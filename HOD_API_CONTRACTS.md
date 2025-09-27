# HOD API Contracts

All endpoints require authenticated HOD users (`request.user.user_type == '2'`). Responses are JSON. Unless stated otherwise, include cookies for session auth.

General client requirements:
- Base path: `/api/...` (proxied by Vite to Django at `http://localhost:8000`)
- Always send `credentials: 'include'` in fetch
- Content-Type: `application/json` for POST/PUT/DELETE with body
 - CSRF: If Django CSRF is enabled, set header `X-CSRFToken` with the cookie value `csrftoken` for state-changing requests.

Authorization probe (used by `client/src/components/RequireHOD.jsx`):
- Suggested endpoint to probe: `GET /api/hod_manage_students/` (returns 200 with `status: success` for authorized HOD; `status: error` otherwise)
- Frontend should treat `status !== 'success'` as unauthorized and redirect to `/hod-login`.

---

## 1) Staff–Subject Assignment
`/api/hod_assign_staff_subject/`

- GET: Fetch staff, subjects, and current assignments for HOD’s course
  - Request: none
  - Response:
    ```json
    {
      "status": "success",
      "staff": [
        {"id": 1, "admin": {"first_name": "A", "last_name": "B", "email": "a@x"}}
      ],
      "subjects": [
        {"id": 10, "name": "Math"}
      ],
      "assignments": [
        {"staff_id": 1, "subject_id": 10}
      ]
    }
    ```

- POST: Assign subject to a staff
  - Request: `{ "staff_id": number, "subject_id": number }`
  - Notes: Subject can only be assigned to one staff; validated within course
  - Response: `{ "status": "success", "assignments": [...] }` (refreshed list)

- DELETE: Unassign subject from a staff
  - Request: `{ "staff_id": number, "subject_id": number }`
  - Response: `{ "status": "success", "assignments": [...] }`

Errors (4xx/200 with status error): `{ "status": "error", "message": string }`

---

## 2) Students
`/api/hod_manage_students/`

- GET: List students in HOD’s course
  - Response:
    ```json
    {
      "status": "success",
      "students": [
        {
          "id": 1,
          "admin": {"first_name": "S", "last_name": "T", "email": "s@x"},
          "gender": "Male",
          "mobile_number": "...",
          "address": "...",
          "session_start": "2023-08-01",
          "session_end": "2027-05-01"
        }
      ]
    }
    ```

Example:
```bash
curl -X GET -b cookies.txt -c cookies.txt \
  http://localhost:8000/api/hod_manage_students/
```

---

## 3) Attendance
`/api/hod_manage_attendance/`

- GET: Load subjects, students, and optionally attendance records for a subject/date
  - Query params (optional): `subject_id`, `date` (YYYY-MM-DD)
  - Response:
    ```json
    {
      "status": "success",
      "subjects": [{"id": 10, "name": "Math"}],
      "students": [{"id": 1, "admin": {"first_name": "S", "last_name": "T", "email": "s@x"}}],
      "attendance_data": [
        {"student_id": 1, "status": true}
      ]
    }
    ```

- POST: Mark/update attendance for a student on a date/subject
  - Request: `{ "subject_id": number, "date": "YYYY-MM-DD", "student_id": number, "status": true|false }`
  - Response: `{ "status": "success", "attendance_data": [...] }`

Examples:
```bash
# Load by subject/date
curl -G -b cookies.txt -c cookies.txt \
  --data-urlencode "subject_id=10" \
  --data-urlencode "date=2025-08-17" \
  http://localhost:8000/api/hod_manage_attendance/

# Mark present
curl -X POST -H "Content-Type: application/json" -b cookies.txt -c cookies.txt \
  -d '{"subject_id":10, "date":"2025-08-17", "student_id":1, "status":true}' \
  http://localhost:8000/api/hod_manage_attendance/
```

---

## 4) Results
`/api/hod_manage_results/`

- GET: Load subjects, students, and optionally results
  - Query params (optional): `subject_id`
  - Response:
    ```json
    {
      "status": "success",
      "subjects": [{"id": 10, "name": "Math"}],
      "students": [{"id": 1, "admin": {"first_name": "S", "last_name": "T"}}],
      "results": [
        {"id": 5, "student_id": 1, "subject_id": 10, "marks": 72}
      ]
    }
    ```

- POST: Add a result
  - Request: `{ "student_id": number, "subject_id": number, "marks": number(0-100) }`
  - Response: `{ "status": "success", "results": [...] }`

- PUT: Update a result
  - URL: `/api/hod_manage_results/{result_id}/`
  - Request: `{ "marks": number(0-100) }`
  - Response: `{ "status": "success", "results": [...] }`

- DELETE: Delete a result
  - URL: `/api/hod_manage_results/{result_id}/`
  - Response: `{ "status": "success", "results": [...] }`

Examples:
```bash
# List for subject
curl -G -b cookies.txt -c cookies.txt \
  --data-urlencode "subject_id=10" \
  http://localhost:8000/api/hod_manage_results/

# Create
curl -X POST -H "Content-Type: application/json" -b cookies.txt -c cookies.txt \
  -d '{"student_id":1, "subject_id":10, "marks":72}' \
  http://localhost:8000/api/hod_manage_results/

# Update
curl -X PUT -H "Content-Type: application/json" -b cookies.txt -c cookies.txt \
  -d '{"marks":80}' \
  http://localhost:8000/api/hod_manage_results/5/

# Delete
curl -X DELETE -b cookies.txt -c cookies.txt \
  http://localhost:8000/api/hod_manage_results/5/
```

---

## 5) Leaves
`/api/hod_manage_leaves/`

- GET: List staff leave applications for HOD course
  - Response:
    ```json
    {
      "status": "success",
      "staff_leaves": [
        {
          "id": 3,
          "staff": {"id": 7, "admin": {"first_name": "A", "last_name": "B", "email": "a@x"}},
          "date": "2025-08-17",
          "message": "...",
          "status": 0
        }
      ]
    }
    ```

- POST (Approve/Reject)
  - URL: `/api/hod_manage_leaves/{leave_id}/`
  - Request: `{ "action": "approve"|"reject", "leave_type": "staff" }`
  - Response: `{ "status": "success", "staff_leaves": [...] }`

Note: CSRF header may be required if Django CSRF protection is enabled.

Examples:
```bash
# List pending
curl -X GET -b cookies.txt -c cookies.txt \
  http://localhost:8000/api/hod_manage_leaves/

# Approve
curl -X POST -H "Content-Type: application/json" -b cookies.txt -c cookies.txt \
  -d '{"action":"approve","leave_type":"staff"}' \
  http://localhost:8000/api/hod_manage_leaves/3/
```

---

## 6) Feedback
`/api/hod_manage_feedback/`

- GET: Load course feedback
  - Response:
    ```json
    {
      "status": "success",
      "student_feedback": [
        {"id": 1, "student": {"id": 2, "admin": {"first_name": "S"}}, "feedback": "...", "reply": "...", "created_at": "...", "subject": {"id":10, "name":"Math"}}
      ],
      "staff_feedback": [
        {"id": 5, "staff": {"id": 7, "admin": {"first_name": "A"}}, "feedback": "...", "reply": null, "created_at": "..."}
      ]
    }
    ```

- POST: Reply to feedback (student or staff)
  - Request: `{ "feedback_id": number, "reply": string, "feedback_type": "student"|"staff" }`
  - Response: `{ "status": "success", "student_feedback": [...] }` or `{ "status": "success", "staff_feedback": [...] }`

Examples:
```bash
# List
curl -X GET -b cookies.txt -c cookies.txt \
  http://localhost:8000/api/hod_manage_feedback/

# Reply to student feedback
curl -X POST -H "Content-Type: application/json" -b cookies.txt -c cookies.txt \
  -d '{"feedback_id":1, "reply":"Thanks for the feedback", "feedback_type":"student"}' \
  http://localhost:8000/api/hod_manage_feedback/
```

---

## Error Shape
- Unauthorized: `{ "status": "error", "message": "Unauthorized" }` (often HTTP 200 with status error)
- Not found / invalid: `{ "status": "error", "message": "..." }`
- Server error: `{ "status": "error", "message": "Internal error" }`

## HTTP Status Conventions
- Successful operations typically return HTTP 200 with `{ status: 'success', ... }`.
- Validation/authorization issues may also return HTTP 200 with `{ status: 'error', message }` to simplify frontend handling, but 4xx/5xx are acceptable where implemented.
- Frontend should branch on the `status` field primarily.

## Mapping to Frontend Components
- `client/src/components/ManageStudents.jsx` → `GET /api/hod_manage_students/`
- `client/src/components/ManageAttendance.jsx` → `GET/POST /api/hod_manage_attendance/`
- `client/src/components/ManageResults.jsx` → `GET/POST/PUT/DELETE /api/hod_manage_results/`
- `client/src/components/ManageLeaves.jsx` → `GET/POST /api/hod_manage_leaves/`
- `client/src/components/ManageFeedback.jsx` → `GET/POST /api/hod_manage_feedback/`

Navigation: All HOD pages should provide a back action to `/hod-dashboard` and are wrapped by `RequireHOD` in `client/src/App.jsx`.

## Filtering and Pagination
- Where query params exist (e.g., `subject_id`, `date`), omit to fetch defaults scoped to HOD’s course.
- Pagination is not currently implemented; endpoints return full datasets scoped to the HOD’s course size. If pagination is added, prefer `page` and `page_size` query params.

## Security Notes
- All data is implicitly scoped to the HOD’s course server-side.
- Subject assignment enforces single-staff-per-subject invariants within the course.
- Ensure cookies are sent on every request; avoid storing sensitive data in localStorage.

