class ApiException(Exception):
    status_code: int
    code: str

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class NotFoundError(ApiException):
    status_code = 404
    code = "not_found"


class ValidationError(ApiException):
    status_code = 400
    code = "validation_error"


class SlotConflictError(ApiException):
    status_code = 409
    code = "slot_unavailable"
