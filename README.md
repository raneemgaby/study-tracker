# Study Tracker

## 1. Running with Docker

```powershell
git clone https://github.com/raneemgaby/study-tracker.git
cd study-tracker
Copy-Item .env.example .env
```

Set the following variables in the root `.env` file, replacing the example credentials with your own:

```env
APP_PORT=8080
PORT=3000
NODE_ENV=production
MONGO_INITDB_ROOT_USERNAME=your_username
MONGO_INITDB_ROOT_PASSWORD=your_password
MONGO_DB=study_tracker
```

```powershell
docker compose up -d --build
docker compose exec api node seed.js
```

Open http://localhost:8080. To stop the application, run `docker compose down`. Do not commit `.env` or `node_modules`.

## 2. Running Without Docker for Development

Install Node.js and MongoDB locally and start MongoDB on port 27017. The following connection string assumes a local development database without authentication.

From the project root:

```powershell
cd server
npm ci
Copy-Item .env.example .env
```

Set `server/.env`:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/study_tracker
```

```powershell
npm run dev
```

In another terminal, from the project root:

```powershell
cd client
npm ci
npm run dev
```

Open http://localhost:5173. Vite forwards relative `/api` requests to the Express backend at `http://localhost:3000`.

## 3. File Organization

| File or directory | Responsibility |
|---|---|
| `server/models/Course.js` | Course schema and shared JSON transformation. |
| `server/models/Task.js` | Task schema and course reference. |
| `server/routes/courses.js` | Course CRUD routes. |
| `server/routes/tasks.js` | Task CRUD, filters and pagination. |
| `server/middleware/HttpError.js` | Custom HTTP error class. |
| `server/middleware/errorHandler.js` | Central JSON error responses. |
| `server/middleware/notFound.js` | Handles unknown routes. |
| `server/app.js` | Configures Express, routers and middleware. |
| `server/server.js` | Connects to MongoDB and starts the server. |
| `server/config.js` | Reads and validates environment configuration. |
| `server/seed.js` | Inserts sample records without duplicate seed records. |
| `client/src/api/request.js` | Fetch wrapper and error handling. |
| `client/src/api/courses.js`, `tasks.js` | Course and task API functions. |
| `client/src/components/TaskList.jsx`, `Pagination.jsx` | Task actions and pagination controls. |
| `client/src/pages/TasksPage.jsx` | Main task page, filters and forms. |
| `client/src/pages/CoursePage.jsx` | Selected course and its tasks. |
| `client/src/App.jsx`, `main.jsx` | React routes and application initialization. |
| `client/src/index.css` | Application styling. |
| `client/index.html` | HTML entry point. |
| `client/vite.config.js` | Vite development server and proxy. |
| `client/.oxlintrc.json` | Linter configuration. |
| `compose.yaml` | Services, environment, networking and volume. |
| `server/Dockerfile`, `client/Dockerfile` | Backend and frontend image builds. |
| `client/nginx.conf` | Static files, SPA fallback and API proxy. |
| `.env.example`, `server/.env.example` | Environment configuration examples. |
| `.gitignore`, `.dockerignore` files | Exclude unnecessary or sensitive files. |
| `package.json`, `package-lock.json` files | Scripts, dependencies and locked versions. |

## 4. Testing Evidence

Tests performed on 17 December 2026. The following are excerpts from actual terminal output; repetitive HTTP headers are omitted, but status lines and JSON bodies are retained.

### 4.1 Container status

```powershell
docker compose ps
```

```text
NAME                IMAGE             COMMAND                  SERVICE   CREATED         STATUS                   PORTS
bonus-lab-api-1     bonus-lab-api     "docker-entrypoint.s…"   api       8 minutes ago   Up 8 minutes             3000/tcp
bonus-lab-mongo-1   mongo:8           "docker-entrypoint.s…"   mongo     8 minutes ago   Up 8 minutes (healthy)   27017/tcp
bonus-lab-nginx-1   bonus-lab-nginx   "/docker-entrypoint.…"   nginx     8 minutes ago   Up 8 minutes             0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
```

Only Nginx publishes a host port.

### 4.2 API errors

**Malformed JSON**

```powershell
'{"name":' | curl.exe -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" --data-binary '@-'
```

```text
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
{"error":{"status":400,"message":"Invalid JSON"}}
```

**Malformed ID**

```powershell
curl.exe -i http://localhost:8080/api/courses/abc
```

```text
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
{"error":{"status":400,"message":"Invalid id"}}
```

**Unknown ID**

```powershell
curl.exe -i http://localhost:8080/api/courses/000000000000000000000000
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
{"error":{"status":404,"message":"Course not found"}}
```

**Validation failure**

```powershell
'{}' | curl.exe -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" --data-binary '@-'
```

```text
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
{"error":{"status":400,"message":"Validation failed","details":[{"field":"name","message":"Path `name` is required."},{"field":"code","message":"Path `code` is required."}]}}
```

**Duplicate course**

```powershell
'{"name":"Web Programming","code":"WEB301"}' | curl.exe -i -X POST http://localhost:8080/api/courses -H "Content-Type: application/json" --data-binary '@-'
```

```text
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8
{"error":{"status":409,"message":"Duplicate value"}}
```

**Deleting a course with tasks**

```powershell
curl.exe -i -X DELETE http://localhost:8080/api/courses/6b240efe9122020fe3f2d4d0
```

```text
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8
{"error":{"status":409,"message":"Cannot delete a course that still has tasks"}}
```

**Unknown URL**

```powershell
curl.exe -i http://localhost:8080/api/unknown
```

```text
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
{"error":{"status":404,"message":"Cannot GET /api/unknown"}}
```

### 4.3 Filtering and pagination

**Status filter**

```powershell
curl.exe -i "http://localhost:8080/api/tasks?status=doing"
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
{"items":[{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Prepare project report","createdAt":"2026-12-17T16:34:06.297Z","status":"doing","updatedAt":"2026-12-17T17:05:21.607Z","id":"6b240efe9122020fe3f2d4d8"},{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Review software design","createdAt":"2026-12-17T16:34:06.295Z","status":"doing","updatedAt":"2026-12-17T16:50:01.135Z","id":"6b240efe9122020fe3f2d4d7"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Practice REST API","createdAt":"2026-12-17T16:34:06.289Z","status":"doing","updatedAt":"2026-12-17T16:50:01.123Z","id":"6b240efe9122020fe3f2d4d4"}],"page":1,"limit":10,"total":3}
```

**Course filter**

```powershell
curl.exe -i "http://localhost:8080/api/tasks?course=6b240efe9122020fe3f2d4d0"
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
{"items":[{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Practice REST API","createdAt":"2026-12-17T16:34:06.289Z","status":"doing","updatedAt":"2026-12-17T16:50:01.123Z","id":"6b240efe9122020fe3f2d4d4"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Study React hooks","createdAt":"2026-12-17T16:34:06.286Z","status":"todo","updatedAt":"2026-12-17T16:50:01.117Z","id":"6b240efe9122020fe3f2d4d3"}],"page":1,"limit":10,"total":2}
```

**Page two, limit one**

```powershell
curl.exe -i "http://localhost:8080/api/tasks?page=2&limit=1"
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
{"items":[{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Review software design","createdAt":"2026-12-17T16:34:06.295Z","status":"doing","updatedAt":"2026-12-17T16:50:01.135Z","id":"6b240efe9122020fe3f2d4d7"}],"page":2,"limit":1,"total":4}
```

### 4.4 Database persistence

```powershell
'{"title":"Final persistence test","course":"6b240efe9122020fe3f2d4d0","status":"todo"}' | curl.exe -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" --data-binary '@-'
```

```text
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
{"title":"Final persistence test","course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"status":"todo","createdAt":"2026-12-17T18:49:11.521Z","updatedAt":"2026-12-17T18:49:11.521Z","id":"6b242ea73af9854568b4a697"}
```

```powershell
docker compose down
docker compose up -d
```

```text
[+] down 4/4
 ✔ Container bonus-lab-nginx-1 Removed   0.5s
 ✔ Container bonus-lab-api-1   Removed   3.3s
 ✔ Container bonus-lab-mongo-1 Removed   1.5s
 ✔ Network bonus-lab_default   Removed   0.2s
[+] up 4/4
 ✔ Network bonus-lab_default   Created   0.0s
 ✔ Container bonus-lab-mongo-1 Healthy   6.3s
 ✔ Container bonus-lab-api-1   Started   6.3s
 ✔ Container bonus-lab-nginx-1 Started   6.4s
```

```powershell
curl.exe -i http://localhost:8080/api/tasks
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
{"items":[{"title":"Final persistence test","course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"status":"todo","createdAt":"2026-12-17T18:49:11.521Z","updatedAt":"2026-12-17T18:49:11.521Z","id":"6b242ea73af9854568b4a697"},{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Prepare project report","createdAt":"2026-12-17T16:34:06.297Z","status":"doing","updatedAt":"2026-12-17T17:05:21.607Z","id":"6b240efe9122020fe3f2d4d8"},{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Review software design","createdAt":"2026-12-17T16:34:06.295Z","status":"doing","updatedAt":"2026-12-17T16:50:01.135Z","id":"6b240efe9122020fe3f2d4d7"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Practice REST API","createdAt":"2026-12-17T16:34:06.289Z","status":"doing","updatedAt":"2026-12-17T16:50:01.123Z","id":"6b240efe9122020fe3f2d4d4"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Study React hooks","createdAt":"2026-12-17T16:34:06.286Z","status":"todo","updatedAt":"2026-12-17T16:50:01.117Z","id":"6b240efe9122020fe3f2d4d3"}],"page":1,"limit":10,"total":5}
```

The task `6b242ea73af9854568b4a697` remains after recreating the containers. `docker compose down -v` would remove the named volume and its stored data.

### 4.5 Client refresh

I opened `http://localhost:8080/courses/6b240efe9122020fe3f2d4d2` and refreshed the browser during testing. The course page remained accessible without a 404 error.

### 4.6 Deliberate API failure

```powershell
docker compose stop api
```

```text
[+] stop 1/1
 ✔ Container bonus-lab-api-1 Stopped     3.2s
```

```powershell
curl.exe -i http://localhost:8080/api/tasks
```

```text
HTTP/1.1 504 Gateway Time-out
Content-Type: text/html
<html>
<head><title>504 Gateway Time-out</title></head>
<body>
<center><h1>504 Gateway Time-out</h1></center>
<hr><center>nginx/1.31.11</center>
</body>
</html>
```

Nginx returned 504 because the stopped API did not respond before the upstream timeout. This gateway error is generated by Nginx, not the Express error handler.

```powershell
docker compose start api
```

```text
[+] start 2/2
 ✔ Container bonus-lab-mongo-1 Healthy   0.5s
 ✔ Container bonus-lab-api-1   Started   0.2s
```

```powershell
docker compose logs --tail=10 api
```

```text
api-1  | Connected to MongoDB
api-1  | Server running on port 3000
api-1  | Connected to MongoDB
api-1  | Server running on port 3000
```

```powershell
curl.exe -i http://localhost:8080/api/tasks
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
{"items":[{"title":"Final persistence test","course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"status":"todo","createdAt":"2026-12-17T18:49:11.521Z","updatedAt":"2026-12-17T18:49:11.521Z","id":"6b242ea73af9854568b4a697"},{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Prepare project report","createdAt":"2026-12-17T16:34:06.297Z","status":"doing","updatedAt":"2026-12-17T17:05:21.607Z","id":"6b240efe9122020fe3f2d4d8"},{"course":{"code":"SE301","name":"Software Engineering","id":"6b240efe9122020fe3f2d4d2"},"title":"Review software design","createdAt":"2026-12-17T16:34:06.295Z","status":"doing","updatedAt":"2026-12-17T16:50:01.135Z","id":"6b240efe9122020fe3f2d4d7"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Practice REST API","createdAt":"2026-12-17T16:34:06.289Z","status":"doing","updatedAt":"2026-12-17T16:50:01.123Z","id":"6b240efe9122020fe3f2d4d4"},{"course":{"code":"WEB301","name":"Web Programming","id":"6b240efe9122020fe3f2d4d0"},"title":"Study React hooks","createdAt":"2026-12-17T16:34:06.286Z","status":"todo","updatedAt":"2026-12-17T16:50:01.117Z","id":"6b240efe9122020fe3f2d4d3"}],"page":1,"limit":10,"total":5}
```

### 4.7 MongoDB authentication

```powershell
docker compose exec mongo mongosh --quiet --eval "db.getSiblingDB('study_tracker').tasks.findOne()"
```

```text
MongoServerError: Command find requires authentication
```

```powershell
docker compose exec mongo sh
```

Inside the container:

```sh
mongosh --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin
```

Actual successful connection output (excerpt):

```text
Connecting to:          mongodb://<credentials>@127.0.0.1:27017/?directConnection=true&serverSelectionTimeoutMS=2000&authSource=admin&appName=mongosh+2.14.3
Using MongoDB:          8.3.17
Using Mongosh:          2.14.3
test> use study_tracker
switched to db study_tracker
study_tracker> db.tasks.countDocuments({})
5
study_tracker> exit
# exit
```

The unauthenticated query was rejected, while the authenticated shell connected to the study_tracker database and successfully counted five task documents.

## 5. Reasoning Questions

### 1. Why are app.js and server.js separate?

The app.js file configures Express, routers and middleware. The server.js file connects to MongoDB and starts listening. This separation allows the application to be imported for testing without automatically starting the server.

### 2. Why is the error-handling middleware registered last?

Express processes middleware in registration order. The error handler must come after the routers so that errors passed forward from the routes can reach it. If registered before the routers, it would not catch their later errors.

### 3. Why does refreshing /courses/:id return 404 on a static server, and how does try_files fix it?

The server looks for a physical file matching the URL, but React Router handles that route in the browser. Nginx uses `try_files` to return index.html when no matching file exists. React Router then displays the requested course page.

### 4. Why does the API connect to mongo:27017 instead of localhost:27017?

Localhost inside the API container refers to that container itself. Docker Compose provides service-name resolution on its internal network, allowing the API to reach the MongoDB container using `mongo:27017`.

### 5. Why must MongoDB have no published port, and why is a host firewall not reliable protection?

MongoDB only needs to communicate with the API over the internal Docker network. Publishing its port unnecessarily exposes the database outside that network. Docker can configure forwarding rules that bypass some host firewall rules, so avoiding publication is safer.

### 6. Compare serving React with Express and Nginx. When would you choose each?

Express can serve static React files and API requests together, which is convenient for smaller applications. Nginx is suitable for efficient static file delivery and proxying requests to separate backend services. This project uses Nginx to separate frontend delivery from backend logic.

### 7. What is the difference between docker compose down and docker compose down -v?

The normal down command removes containers and networks while preserving named volumes. The down -v command also removes named volumes, which would delete the stored MongoDB data in this project.

## 6. Self-Study

### Waiting for MongoDB in Compose

A running container does not necessarily mean its service is ready.  
A healthcheck checks whether MongoDB is responding.  
I used `depends_on` with `condition: service_healthy` so the API waits for MongoDB readiness.

Reference: https://docs.docker.com/compose/how-tos/startup-order/

### Pagination with Mongoose

`skip()` skips previous records and `limit()` controls the number returned.  
`sort()` provides consistent ordering and `countDocuments()` counts matching records.  
A maximum limit prevents unnecessarily large responses.

Reference: https://mongoosejs.com/docs/api/query.html

### Compose environment handling

`env_file` loads variables into a container from a file.  
`environment` explicitly sets variables inside a container.  
`${VARIABLE}` substitutes values from the host environment or root `.env` when Compose processes its configuration.

Reference: https://docs.docker.com/compose/how-tos/environment-variables/

## 7. Challenges

I initially had problems connecting to MongoDB because of missing environment configuration. I corrected the environment variables and checked that the database service was running.

I also encountered Docker build errors caused by incorrect Dockerfile names and contents. After correcting them, the containers built and started successfully.
