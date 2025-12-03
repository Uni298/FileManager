const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs-extra");
const path = require("path");
const { exec } = require("child_process");
const { promisify } = require("util");

const execAsync = promisify(exec);
const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = req.body.path || "/";
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage });

// Helper function to get file stats with error handling
async function getFileStats(filePath) {
  try {
    const stats = await fs.stat(filePath);
    return {
      name: path.basename(filePath),
      path: filePath,
      isDirectory: stats.isDirectory(),
      size: stats.size,
      modified: stats.mtime,
      permissions: stats.mode.toString(8).slice(-3),
      isFile: stats.isFile(),
    };
  } catch (error) {
    console.error(`Error getting stats for ${filePath}:`, error);
    return null;
  }
}

// API Routes

// List directory contents
app.get("/api/files", async (req, res) => {
  try {
    const dirPath = req.query.path || process.cwd();

    // Validate path exists
    if (!(await fs.pathExists(dirPath))) {
      return res.status(404).json({ error: "Directory not found" });
    }

    const items = await fs.readdir(dirPath);
    const fileList = [];

    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stats = await getFileStats(fullPath);
      if (stats) {
        fileList.push(stats);
      }
    }

    // Sort: directories first, then files
    fileList.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });

    res.json({
      currentPath: dirPath,
      files: fileList,
    });
  } catch (error) {
    console.error("Error listing files:", error);
    res.status(500).json({ error: error.message });
  }
});

// Download file
app.get("/api/download", async (req, res) => {
  try {
    const filePath = req.query.path;

    if (!filePath || !(await fs.pathExists(filePath))) {
      return res.status(404).json({ error: "File not found" });
    }

    const stats = await fs.stat(filePath);
    if (stats.isDirectory()) {
      return res.status(400).json({ error: "Cannot download directory" });
    }

    res.download(filePath);
  } catch (error) {
    console.error("Error downloading file:", error);
    res.status(500).json({ error: error.message });
  }
});

// Read file content for editor
app.get("/api/file-content", async (req, res) => {
  try {
    const filePath = req.query.path;

    if (!filePath || !(await fs.pathExists(filePath))) {
      return res.status(404).json({ error: "File not found" });
    }

    const content = await fs.readFile(filePath, "utf-8");
    res.json({ content });
  } catch (error) {
    console.error("Error reading file:", error);
    res.status(500).json({ error: error.message });
  }
});

// Upload files
app.post("/api/upload", upload.array("files"), async (req, res) => {
  try {
    const uploadPath = req.body.uploadPath || process.cwd();
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    // Move files to the correct location
    for (const file of files) {
      const targetPath = path.join(uploadPath, file.originalname);
      await fs.move(file.path, targetPath, { overwrite: true });
    }

    res.json({ message: "Files uploaded successfully", count: files.length });
  } catch (error) {
    console.error("Error uploading files:", error);
    res.status(500).json({ error: error.message });
  }
});

// Create folder
app.post("/api/create-folder", async (req, res) => {
  try {
    const { path: folderPath, name } = req.body;
    const newFolderPath = path.join(folderPath, name);

    await fs.ensureDir(newFolderPath);
    res.json({ message: "Folder created successfully", path: newFolderPath });
  } catch (error) {
    console.error("Error creating folder:", error);
    res.status(500).json({ error: error.message });
  }
});

// Rename file or folder
app.post("/api/rename", async (req, res) => {
  try {
    const { oldPath, newName } = req.body;
    const newPath = path.join(path.dirname(oldPath), newName);

    await fs.rename(oldPath, newPath);
    res.json({ message: "Renamed successfully", newPath });
  } catch (error) {
    console.error("Error renaming:", error);
    res.status(500).json({ error: error.message });
  }
});

// Copy file or folder
app.post("/api/copy", async (req, res) => {
  try {
    const { sourcePath, destinationPath } = req.body;

    await fs.copy(sourcePath, destinationPath, { overwrite: true });
    res.json({ message: "Copied successfully" });
  } catch (error) {
    console.error("Error copying:", error);
    res.status(500).json({ error: error.message });
  }
});

// Move file or folder
app.post("/api/move", async (req, res) => {
  try {
    const { sourcePath, destinationPath } = req.body;

    await fs.move(sourcePath, destinationPath, { overwrite: true });
    res.json({ message: "Moved successfully" });
  } catch (error) {
    console.error("Error moving:", error);
    res.status(500).json({ error: error.message });
  }
});

// Delete file or folder
app.post("/api/delete", async (req, res) => {
  try {
    const { path: itemPath } = req.body;

    await fs.remove(itemPath);
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("Error deleting:", error);
    res.status(500).json({ error: error.message });
  }
});

// Save file content from editor
app.post("/api/save-file", async (req, res) => {
  try {
    const { path: filePath, content } = req.body;

    await fs.writeFile(filePath, content, "utf-8");
    res.json({ message: "File saved successfully" });
  } catch (error) {
    console.error("Error saving file:", error);
    res.status(500).json({ error: error.message });
  }
});

// Change file permissions (Unix-like systems)
app.post("/api/chmod", async (req, res) => {
  try {
    const { path: filePath, permissions } = req.body;

    // Convert permissions string (e.g., "755") to octal
    const mode = parseInt(permissions, 8);
    await fs.chmod(filePath, mode);

    res.json({ message: "Permissions changed successfully" });
  } catch (error) {
    console.error("Error changing permissions:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get drives (Windows) or root directories
app.get("/api/drives", async (req, res) => {
  try {
    if (process.platform === "win32") {
      // Windows: Get available drives
      const { stdout } = await execAsync("wmic logicaldisk get name");
      const drives = stdout
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && line !== "Name")
        .map((drive) => ({ name: drive, path: drive + "\\" }));

      res.json({ drives });
    } else {
      // Unix-like: Return root
      res.json({ drives: [{ name: "Root", path: "/" }] });
    }
  } catch (error) {
    console.error("Error getting drives:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`File Manager Server running on http://localhost:${PORT}`);
  console.log(`Full system access enabled`);
});
