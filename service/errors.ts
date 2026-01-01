export type ServiceErrorCode =
  | "NOT_FOUND"
  | "NOT_AUTHORIZED"
  | "VALIDATION"
  | "BUSINESS_RULE"
  | "INTERNAL";

export type ServiceError = {
  code: ServiceErrorCode;
  statusCode: number;
  message: string;
};

export const serviceError = {
  notFound(message: string): ServiceError {
    return { code: "NOT_FOUND", statusCode: 404, message };
  },
  notAuthorized(message: string): ServiceError {
    return { code: "NOT_AUTHORIZED", statusCode: 403, message };
  },
  validation(message: string): ServiceError {
    return { code: "VALIDATION", statusCode: 400, message };
  },
  businessRule(message: string): ServiceError {
    return { code: "BUSINESS_RULE", statusCode: 422, message };
  },
  internal(message = "予期しないエラーが発生しました。"): ServiceError {
    return { code: "INTERNAL", statusCode: 500, message };
  },
};
