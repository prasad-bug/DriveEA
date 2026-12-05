# DriveEA – Project Architecture

## 1. High-Level Architecture

DriveEA follows a decoupled **3-Tier Client-Server Architecture**:

1. **Presentation Tier (Frontend)**: React.js + Vite + Tailwind CSS. Communicates with the backend via Axios REST calls with JWT Bearer tokens.
2. **Application Tier (Backend)**: Node.js + Express.js REST API. Handles authentication, request validation, file/folder business logic, ownership checks, and storage abstraction.
3. **Data & Storage Tier**:
   - **MongoDB (Mongoose)**: Stores `User`, `Folder`, and `File` metadata.
   - **Storage Provider (`local` / `cloudinary`)**: Controlled by `STORAGE_PROVIDER` environment variable. Local disk (`backend/uploads/`) is used in development; Cloudinary is used in production.

## 2. Data Flow

### Authentication Flow
1. User submits credentials on `/login` or `/register`.
2. Backend validates input, hashes/compares password with `bcryptjs`, and signs a JWT.
3. Frontend stores the JWT in `localStorage` and attaches `Authorization: Bearer <token>` to all subsequent API requests.

### File Upload & Download Flow
1. User selects a file in the React UI.
2. `Multer` middleware validates MIME type and file size (`MAX_FILE_SIZE_MB`) and writes a sanitized temporary file.
3. `storageService.js` either keeps the file in `backend/uploads/` (`local`) or uploads it to Cloudinary (`cloudinary`) and removes the temp file.
4. File metadata is saved in MongoDB with `owner: req.user._id`.
5. On download, the backend verifies `owner === req.user._id` before streaming the local file or redirecting to the Cloudinary URL.
