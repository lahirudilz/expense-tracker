package com.expensetracker.common.error;

public record FieldValidationError(String field, String message) {
}
