# CRM API Design — v1

## Base URL: `/api/v1`

---

## 1. AUTH

### POST `/auth/login`
**Auth:** ❌  
**Request:**
```json
{ "username": "admin", "password": "Admin@123456" }
```
**Response 200:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "user": { "id": "...", "fullName": "...", "username": "...", "isSuperAdmin": true }
  }
}
```
**Errors:** `VALIDATION_ERROR` | `INVALID_CREDENTIALS` | `USER_BLOCKED` | `TOO_MANY_REQUESTS`

---

### POST `/auth/refresh`
**Auth:** ❌  
**Request:**
```json
{ "refreshToken": "eyJ..." }
```
**Response 200:**
```json
{ "success": true, "data": { "accessToken": "eyJ...", "refreshToken": "eyJ..." } }
```
**Errors:** `INVALID_TOKEN` | `TOKEN_EXPIRED`

---

### POST `/auth/logout`
**Auth:** ✅  
**Request:**
```json
{ "refreshToken": "eyJ..." }
```
**Response 200:**
```json
{ "success": true, "message": "Tizimdan chiqildi" }
```

---

### GET `/auth/me`
**Auth:** ✅  
**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "username": "admin",
    "fullName": "Super Administrator",
    "department": "Administration",
    "isSuperAdmin": true,
    "roles": [{ "id": "...", "name": "Super Admin" }],
    "permissions": {
      "customers": { "canView": true, "canCreate": true, "canEdit": true, "canDelete": true },
      "deals": { "canView": true, "canCreate": true, "canEdit": true, "canDelete": true }
    }
  }
}
```

---

## 2. USERS (Admin only)

### GET `/users`
**Auth:** ✅ Super Admin  
**Query:** `?page=1&limit=20&search=ali&status=ACTIVE&department=Sales`  
**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...", "username": "ali01", "fullName": "Ali Karimov",
      "department": "Sales", "status": "ACTIVE",
      "roles": [{ "id": "...", "name": "Sales Manager" }],
      "lastLoginAt": "2024-01-15T10:30:00Z",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": { "total": 50, "page": 1, "limit": 20, "totalPages": 3 }
}
```

---

### POST `/users`
**Auth:** ✅ Super Admin  
**Request:**
```json
{
  "username": "ali01",
  "password": "SecurePass@123",
  "fullName": "Ali Karimov",
  "department": "Sales",
  "roleId": "role_cuid"
}
```
**Response 201:**
```json
{ "success": true, "data": { "id": "...", "username": "ali01", "fullName": "Ali Karimov" }, "message": "Xodim yaratildi" }
```
**Errors:** `VALIDATION_ERROR` | `CONFLICT` (username band)

---

### GET `/users/:id`
**Auth:** ✅ Super Admin  
**Response 200:** User detail + roles + permissions

---

### PUT `/users/:id`
**Auth:** ✅ Super Admin  
**Request:**
```json
{ "fullName": "Ali Karimov", "department": "Marketing", "roleId": "..." }
```

---

### PATCH `/users/:id/status`
**Auth:** ✅ Super Admin  
**Request:**
```json
{ "status": "BLOCKED" }
```
**Response 200:**
```json
{ "success": true, "message": "Xodim bloklandi" }
```

---

### PATCH `/users/:id/password`
**Auth:** ✅ Super Admin  
**Request:**
```json
{ "newPassword": "NewPass@123" }
```

---

### DELETE `/users/:id`
**Auth:** ✅ Super Admin  
**Note:** Super Admin o'chirib bo'lmaydi  
**Response 200:**
```json
{ "success": true, "message": "Xodim o'chirildi" }
```
**Errors:** `FORBIDDEN` (super admin o'chirishga urinish)

---

## 3. ROLES & PERMISSIONS (Admin only)

### GET `/roles`
**Auth:** ✅ Super Admin  
**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...", "name": "Sales Manager", "description": "...",
      "isSystem": false, "userCount": 5,
      "permissions": [
        { "moduleKey": "customers", "moduleName": "Mijozlar", "canView": true, "canCreate": true, "canEdit": true, "canDelete": false }
      ]
    }
  ]
}
```

---

### POST `/roles`
**Auth:** ✅ Super Admin  
**Request:**
```json
{
  "name": "Sales Manager",
  "description": "Savdo bo'limi xodimi",
  "permissions": [
    { "moduleId": "...", "canView": true, "canCreate": true, "canEdit": true, "canDelete": false }
  ]
}
```

---

### PUT `/roles/:id`
**Auth:** ✅ Super Admin  
**Request:** Same as POST  
**Errors:** `FORBIDDEN` (system role o'zgartirish)

---

### DELETE `/roles/:id`
**Auth:** ✅ Super Admin  
**Errors:** `FORBIDDEN` (system role) | `CONFLICT` (xodimlarga biriktirilgan)

---

### PUT `/roles/:id/permissions`
**Auth:** ✅ Super Admin  
**Request:**
```json
{
  "permissions": [
    { "moduleId": "...", "canView": true, "canCreate": false, "canEdit": false, "canDelete": false }
  ]
}
```

---

## 4. MODULES (Admin only)

### GET `/modules`
**Auth:** ✅  
**Response 200:**
```json
{
  "success": true,
  "data": [
    { "id": "...", "key": "customers", "name": "Mijozlar", "icon": "Users", "order": 2, "isActive": true }
  ]
}
```

### PATCH `/modules/:id/toggle`
**Auth:** ✅ Super Admin  
**Request:**
```json
{ "isActive": false }
```

---

## 5. CUSTOMERS

### GET `/customers`
**Auth:** ✅ `customers.canView`  
**Query:** `?page=1&limit=20&search=Alisher&status=ACTIVE&tag=vip&ownerId=...&sortBy=createdAt&sortOrder=desc`  
**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...", "fullName": "Alisher Umarov", "company": "Tech LLC",
      "phone": "+998901234567", "status": "ACTIVE", "tags": ["vip", "b2b"],
      "owner": { "id": "...", "fullName": "Ali Karimov" },
      "dealsCount": 3, "tasksCount": 2,
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "meta": { "total": 200, "page": 1, "limit": 20, "totalPages": 10 }
}
```

---

### POST `/customers`
**Auth:** ✅ `customers.canCreate`  
**Request:**
```json
{
  "fullName": "Alisher Umarov",
  "company": "Tech LLC",
  "phone": "+998901234567",
  "address": "Toshkent, Chilonzor",
  "status": "LEAD",
  "tags": ["vip"],
  "notes": "Muhim mijoz",
  "ownerId": "user_cuid"
}
```

---

### GET `/customers/:id`
**Auth:** ✅ `customers.canView`  
**Response:** Full customer + deals + tasks + timeline + files

---

### PUT `/customers/:id`
**Auth:** ✅ `customers.canEdit`

---

### DELETE `/customers/:id`
**Auth:** ✅ `customers.canDelete`

---

### GET `/customers/:id/timeline`
**Auth:** ✅ `customers.canView`  
**Query:** `?page=1&limit=20`  
**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...", "action": "CREATED", "description": "Mijoz yaratildi",
      "user": { "id": "...", "fullName": "Ali Karimov" },
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

### POST `/customers/import`
**Auth:** ✅ `customers.canCreate`  
**Content-Type:** `multipart/form-data`  
**Body:** `file: Excel(.xlsx)`  
**Response 200:**
```json
{ "success": true, "data": { "imported": 45, "failed": 2, "errors": [...] } }
```

---

### GET `/customers/export`
**Auth:** ✅ `customers.canView`  
**Query:** `?format=excel|pdf&...filters`  
**Response:** File download

---

## 6. DEALS

### GET `/deals`
**Auth:** ✅ `deals.canView`  
**Query:** `?page=1&limit=20&stage=LEAD&customerId=...&ownerId=...`

---

### GET `/deals/pipeline`
**Auth:** ✅ `deals.canView`  
**Response 200:** Kanban uchun stage bo'yicha guruhlangan
```json
{
  "success": true,
  "data": {
    "LEAD":        { "count": 5, "totalValue": 50000000, "deals": [...] },
    "QUALIFIED":   { "count": 3, "totalValue": 30000000, "deals": [...] },
    "PROPOSAL":    { "count": 2, "totalValue": 20000000, "deals": [...] },
    "NEGOTIATION": { "count": 1, "totalValue": 15000000, "deals": [...] },
    "WON":         { "count": 8, "totalValue": 80000000, "deals": [...] },
    "LOST":        { "count": 2, "totalValue": 10000000, "deals": [...] }
  }
}
```

---

### POST `/deals`
**Auth:** ✅ `deals.canCreate`  
**Request:**
```json
{
  "title": "Enterprise Shartnoma",
  "value": 15000000,
  "currency": "UZS",
  "stage": "LEAD",
  "probability": 30,
  "expectedCloseDate": "2024-03-01",
  "notes": "...",
  "customerId": "...",
  "ownerId": "..."
}
```

---

### PATCH `/deals/:id/stage`
**Auth:** ✅ `deals.canEdit`  
**Request:**
```json
{ "stage": "QUALIFIED" }
```
**Note:** Activity log avtomatik yoziladi

---

### PUT `/deals/:id`
**Auth:** ✅ `deals.canEdit`

---

### DELETE `/deals/:id`
**Auth:** ✅ `deals.canDelete`

---

## 7. TASKS

### GET `/tasks`
**Auth:** ✅ `tasks.canView`  
**Query:** `?page=1&limit=20&status=TODO&priority=HIGH&assignedToId=...&customerId=...`

---

### POST `/tasks`
**Auth:** ✅ `tasks.canCreate`  
**Request:**
```json
{
  "title": "Qo'ng'iroq qilish",
  "description": "Shartnoma haqida gaplashish",
  "dueDate": "2024-02-01T10:00:00Z",
  "priority": "HIGH",
  "status": "TODO",
  "reminderAt": "2024-02-01T09:00:00Z",
  "assignedToId": "user_cuid",
  "customerId": "customer_cuid",
  "dealId": "deal_cuid"
}
```

---

### PATCH `/tasks/:id/status`
**Auth:** ✅ `tasks.canEdit`  
**Request:**
```json
{ "status": "IN_PROGRESS" }
```

---

### PUT `/tasks/:id`
**Auth:** ✅ `tasks.canEdit`

---

### DELETE `/tasks/:id`
**Auth:** ✅ `tasks.canDelete`

---

## 8. MEETINGS

### GET `/meetings`
**Auth:** ✅ `meetings.canView`  
**Query:** `?page=1&limit=20&from=2024-01-01&to=2024-01-31`

---

### GET `/meetings/calendar`
**Auth:** ✅ `meetings.canView`  
**Query:** `?year=2024&month=1`  
**Response:** Calendar uchun sana bo'yicha guruhlangan

---

### POST `/meetings`
**Auth:** ✅ `meetings.canCreate`  
**Request:**
```json
{
  "title": "Yillik shartnoma muhokamasi",
  "description": "...",
  "dateTime": "2024-02-01T14:00:00Z",
  "location": "Ofis, 3-xona",
  "onlineLink": "https://zoom.us/...",
  "attendeeIds": ["user1_cuid", "user2_cuid"]
}
```

---

### PUT `/meetings/:id`
**Auth:** ✅ `meetings.canEdit`

---

### DELETE `/meetings/:id`
**Auth:** ✅ `meetings.canDelete`

---

## 9. FILES

### POST `/files/upload`
**Auth:** ✅  
**Content-Type:** `multipart/form-data`  
**Body:**
```
file: File (max 10MB, pdf|docx|xlsx|jpg|png|jpeg)
entityType: CUSTOMER | DEAL | TASK | MEETING
entityId: cuid
```
**Response 201:**
```json
{ "success": true, "data": { "id": "...", "filename": "contract.pdf", "size": 204800, "mimeType": "application/pdf" } }
```
**Errors:** `FILE_TOO_LARGE` | `INVALID_FILE_TYPE`

---

### GET `/files/:id/download`
**Auth:** ✅  
**Response:** File stream

---

### DELETE `/files/:id`
**Auth:** ✅  
**Note:** Faqat o'z fayli yoki admin o'chira oladi

---

## 10. REPORTS

### GET `/reports/dashboard`
**Auth:** ✅ `reports.canView`  
**Response 200:**
```json
{
  "success": true,
  "data": {
    "totalCustomers": 250,
    "newCustomersThisMonth": 18,
    "totalRevenue": 450000000,
    "revenueThisMonth": 35000000,
    "totalDeals": 80,
    "wonDeals": 45,
    "lostDeals": 10,
    "conversionRate": 56.25,
    "totalTasks": 120,
    "completedTasks": 85,
    "topEmployees": [
      { "user": { "id": "...", "fullName": "Ali Karimov" }, "dealsWon": 12, "revenue": 120000000 }
    ]
  }
}
```

---

### GET `/reports/sales`
**Auth:** ✅ `reports.canView`  
**Query:** `?from=2024-01-01&to=2024-12-31&groupBy=month`  
**Response:** Line/Bar chart uchun data

---

### GET `/reports/pipeline`
**Auth:** ✅ `reports.canView`  
**Response:** Pie chart uchun stage bo'yicha

---

## 11. ACTIVITY LOG

### GET `/activity-logs`
**Auth:** ✅ Super Admin  
**Query:** `?page=1&limit=50&userId=...&entityType=CUSTOMER&from=2024-01-01&to=2024-01-31&search=...`  
**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "user": { "id": "...", "fullName": "Ali Karimov" },
      "action": "CREATE_CUSTOMER",
      "entityType": "CUSTOMER",
      "entityId": "...",
      "description": "Yangi mijoz yaratildi: Alisher Umarov",
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ],
  "meta": { "total": 1500, "page": 1, "limit": 50, "totalPages": 30 }
}
```

---

## 12. SETTINGS

### GET `/settings`
**Auth:** ✅ Super Admin

### PUT `/settings`
**Auth:** ✅ Super Admin  
**Request:**
```json
{
  "companyName": "My Company",
  "timezone": "Asia/Tashkent",
  "language": "uz",
  "theme": "light"
}
```
