<?php

namespace App\Helpers\Response;

use Throwable;

class HttpStatus
{
    /** 200 - OK */
    public static function success(string $message, array $data = [])
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ], 200);
    }

    /** 201 - Created */
    public static function created(string $message, array $data = [])
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ], 201);
    }

    /** 202 - Accepted */
    public static function accepted(string $message, array $data = [])
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ], 202);
    }

    /** 204 - No Content */
    public static function noContent(string $message = '')
    {
        return response()->json([
            'status' => true,
            'message' => $message
        ], 204);
    }

    /** 302 - Found (Redirect) */
    public static function found(string $message, array $data = [])
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ], 302);
    }

    /** 400 - Bad Request */
    public static function badRequest(string $message, array $data = [])
    {
        return response()->json([
            'status' => false,
            'message' => $message,
            'data' => $data
        ], 400);
    }

    /** 401 - Unauthorized */
    public static function unauthorized(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 401);
    }

    public static function paymentRequired($message = "Payment required", $data = [])
    {
        return response()->json([
            'status'  => false,
            'message' => $message,
            'data'    => $data
        ], 402);
    }


    /** 403 - Forbidden */
    public static function forbidden(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 403);
    }

    /** 404 - Not Found */
    public static function notFound(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 404);
    }

    /** 405 - Method Not Allowed */
    public static function methodNotAllowed(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 405);
    }

    /** 409 - Conflict */
    public static function conflict(string $message, array $data = [])
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data'    => $data,
        ], 409);
    }


    /** 410 - Gone */
    public static function gone(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 410);
    }

    /** 422 - Validation Errors */
    public static function unprocessableEntity(string $message, array $errors = [])
    {
        return response()->json([
            'status' => false,
            'message' => $message,
            'errors' => $errors
        ], 422);
    }

    /** 429 - Too Many Requests */
    public static function tooManyRequests(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 429);
    }

    /** 500 - Internal Server Error (Throwable-safe) */
    public static function serverError(Throwable|string $error)
    {
        $message = $error instanceof Throwable ? $error->getMessage() : (string) $error;

        return response()->json([
            'status' => false,
            'message' => 'Server error',
            'error' => $message
        ], 500);
    }

    /** 502 - Bad Gateway */
    public static function badGateway(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 502);
    }

    /** 503 - Service Unavailable */
    public static function serviceUnavailable(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 503);
    }

    /** 504 - Gateway Timeout */
    public static function gatewayTimeout(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 504);
    }

    /** 505 - HTTP Version Not Supported */
    public static function httpVersionNotSupported(string $message)
    {
        return response()->json([
            'status' => false,
            'message' => $message
        ], 505);
    }

    public static function successing(string $message, array $data = [])
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ], 200);
    }
}
