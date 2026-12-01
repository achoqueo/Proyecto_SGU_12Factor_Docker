export class AppError extends Error {
  constructor(messageOrStatus, code, messageOrCode, statusOrDetails = null) {
    // Soporta tanto new AppError("msg", "CODE", 422) como new AppError(422, "CODE", "msg", details)
    const isMessageFirst = typeof messageOrStatus === "string";
    const message = isMessageFirst ? messageOrStatus : messageOrCode;
    const statusCode = isMessageFirst ? (messageOrCode ?? 400) : messageOrStatus;
    const details = isMessageFirst ? null : statusOrDetails;

    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.status = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function publicError(err) {
  if (err instanceof AppError) {
    return {
      status: err.statusCode ?? err.status ?? 400,
      code: err.code ?? "DOMAIN_ERROR",
      message: err.message,
    };
  }

  return {
    status: 500,
    code: "INTERNAL_SERVER_ERROR",
    message: "Ocurrió un error interno al procesar la solicitud.",
  };
}

export function mapErrorToHttp(err) {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode ?? err.status ?? 400,
      body: {
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      },
    };
  }

  if (err && err.code === "23505") {
    return {
      statusCode: 409,
      body: {
        error: {
          code: "DUPLICATE_ENROLLMENT",
          message: "El estudiante ya se encuentra matriculado en esta sección.",
        },
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Ocurrió un error interno al procesar la solicitud.",
      },
    },
  };
}
