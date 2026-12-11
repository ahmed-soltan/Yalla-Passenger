# Authentication API Endpoints

## POST /auth/signup/request-otp

### Payload

```json
{
  "phoneNumber": "+201012345678",
  "accountType": "PASSENGER"
}
```

### Response

```json
{
  "expiresAt": "2026-09-28T13:30:00Z"
}
```

## POST /auth/signup/verify-otp

### Payload

```json
{
  "phoneNumber": "+201012345678",
  "code": "123456",
  "accountType": "PASSENGER",
  "device": {
    "deviceId": "string",
    "deviceName": "string",
    "platform": "android",
    "deviceModel": "string"
  }
}
```

### Response

```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "requiresProfileCompletion": true,
  "user": {
    "id": "string",
    "phoneNumber": "+201012345678",
    "fullName": null,
    "email": null,
    "role": "PASSENGER"
  }
}
```

## POST /auth/login/request-otp

### Payload

```json
{
  "phoneNumber": "+201012345678"
}
```

### Response

```json
{
  "expiresAt": "2026-09-28T13:30:00Z"
}
```

## POST /auth/login/verify-otp

### Payload

```json
{
  "phoneNumber": "+201012345678",
  "code": "123456",
  "device": {
    "deviceId": "string",
    "deviceName": "string",
    "platform": "android",
    "deviceModel": "string"
  }
}
```

### Response

```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "requiresProfileCompletion": false,
  "user": {
    "id": "string",
    "phoneNumber": "+201012345678",
    "fullName": "Ahmed Sultan",
    "email": "ahmed@example.com",
    "avatarUrl": null,
    "dateOfBirth": "2004-02-21",
    "gender": "MALE",
    "role": "PASSENGER"
  }
}
```

## POST /auth/refresh

### Payload

```json
{
  "refreshToken": "string"
}
```

### Response

```json
{
  "accessToken": "string",
  "refreshToken": "string"
}
```

## GET /auth/me

### Payload

```json
{}
```

### Response

```json
{
  "id": "string",
  "phoneNumber": "+201012345678",
  "fullName": "Ahmed Sultan",
  "email": null,
  "dateOfBirth": "2004-02-21",
  "gender": "MALE",
  "role": "PASSENGER"
}
```

## POST /auth/complete-profile

### Payload

```json
{
  "fullName": "Ahmed Sultan",
  "email": "ahmed@example.com",
  "dateOfBirth": "2004-02-21",
  "gender": "MALE"
}
```

### Response

```json
{
  "id": "string",
  "phoneNumber": "+201012345678",
  "fullName": "Ahmed Sultan",
  "email": "ahmed@example.com",
  "role": "PASSENGER"
}
```

## POST /auth/logout

### Payload

```json
{
  "refreshToken": "string"
}
```

### Response

```http
204 No Content
```
