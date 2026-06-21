# CodeAlpha_SocialHub
## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
```

### 2. Navigate to the Project Folder

```bash
cd social-media-app
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Create a .env File

Create a `.env` file in the root directory and add:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

SESSION_SECRET=your_secret_key
```

### Example for Local MongoDB

```env
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/socialhub

SESSION_SECRET=mysecretkey
```

### 5. Start MongoDB

Make sure MongoDB is running locally or use MongoDB Atlas.

### 6. Run the Application

Development Mode:

```bash
npm run dev
```

Production Mode:

```bash
npm start
```

### 7. Open in Browser

```text
http://localhost:5000
