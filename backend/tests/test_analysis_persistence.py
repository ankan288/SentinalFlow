"""Regression coverage for storing AI analysis with DynamoDB's numeric types.

Run from repository root:
python -m unittest discover -s backend/tests -p test_analysis_persistence.py
"""
import importlib
import json
import sys
import unittest
from decimal import Decimal
from pathlib import Path
from unittest.mock import patch

from boto3.dynamodb.types import TypeSerializer

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "functions" / "api"))
with patch("boto3.resource"), patch("boto3.client"):
    handler = importlib.import_module("analyze_handler")


class AnalysisPersistenceTest(unittest.TestCase):
    def test_nested_floats_are_serializable_without_mutating_response(self):
        analysis = {
            "confidence_score": 0.92,
            "recommended_actions": [{"weight": 0.15, "attempts": 2}],
            "reviewed": False,
            "note": None,
        }
        before = json.dumps(analysis)
        with patch.object(handler, "table") as table:
            handler.save_analysis_to_db("INC-001", analysis)
            stored = table.update_item.call_args.kwargs["ExpressionAttributeValues"][":a"]
        self.assertEqual(stored["confidence_score"], Decimal("0.92"))
        self.assertEqual(stored["recommended_actions"][0]["weight"], Decimal("0.15"))
        self.assertEqual(TypeSerializer().serialize(stored)["M"]["confidence_score"], {"N": "0.92"})
        self.assertEqual(json.dumps(analysis), before)

    def test_non_finite_score_is_not_written(self):
        with patch.object(handler, "table") as table:
            with self.assertRaises(ValueError):
                handler.save_analysis_to_db("INC-001", {"confidence_score": float("nan")})
            table.update_item.assert_not_called()


if __name__ == "__main__":
    unittest.main()
