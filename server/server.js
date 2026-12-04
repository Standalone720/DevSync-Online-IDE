const express = require("express");
const cors = require("cors");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const app = express();

const PORT = 5001;

app.use(
  cors({
    origin: "http://localhost:3000",
  })
);

app.use(express.json({ limit: "100kb" }));

/*
 * Health check
 */
app.get("/", (req, res) => {
  res.json({
    message: "DevSync server is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "devsync-server",
  });
});

/*
 * Execute Python code
 */
app.post("/api/execute", (req, res) => {
  const { language, code, input = ""} = req.body;

  if (!language || typeof code !== "string") {
    return res.status(400).json({
      success: false,
      stdout: "",
      stderr: "",
      error: "language and code are required",
      exitCode: null,
      timedOut: false,
    });
  }

  if (!["python", "cpp", "c"].includes(language)) {
    return res.status(400).json({
      success: false,
      stdout: "",
      stderr: "",
      error: "Currently supported languages are Python, C and C++.",
      exitCode: null,
      timedOut: false,
    });
  }

  const tempDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), "devsync-")
  );

  const extension =
    language === "python"
      ? "py"
      : language === "c"
      ? "c"
      : "cpp";

  const filePath = path.join(tempDirectory, `main.${extension}`);
  const executablePath = path.join(tempDirectory, "main");

  try {
    fs.writeFileSync(filePath, code, "utf8");

    let command;
    let args;

    if (language === "python") {
      command = "python3";
      args = [filePath];
    } else if (language === "c") {
      command = "gcc";
      args = [filePath, "-o", executablePath];
    } else {
      command = "g++";
      args = [filePath, "-o", executablePath];
    }

    const process = spawn(command, args);

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const MAX_OUTPUT = 50 * 1024;

    if (input) {
  process.stdin.write(input);
  process.stdin.end();
}

    process.stdout.on("data", (data) => {
      stdout += data.toString();

      if (stdout.length > MAX_OUTPUT) {
        process.kill("SIGKILL");
      }
    });

    process.stderr.on("data", (data) => {
      stderr += data.toString();

      if (stderr.length > MAX_OUTPUT) {
        process.kill("SIGKILL");
      }
    });

    const timeout = setTimeout(() => {
      timedOut = true;
      process.kill("SIGKILL");
    }, 5000);

    process.on("close", (exitCode) => {
      clearTimeout(timeout);

      /*
       * C/C++ compilation succeeded.
       * Now execute the compiled program.
       */
      if (
        !timedOut &&
        (language === "c" || language === "cpp") &&
        exitCode === 0
      ) {
        const runProcess = spawn(executablePath);

        if (input) {
  runProcess.stdin.write(input);
  runProcess.stdin.end();
}

        let runStdout = "";
        let runStderr = "";
        let runTimedOut = false;

        runProcess.stdout.on("data", (data) => {
          runStdout += data.toString();

          if (runStdout.length > MAX_OUTPUT) {
            runProcess.kill("SIGKILL");
          }
        });

        runProcess.stderr.on("data", (data) => {
          runStderr += data.toString();

          if (runStderr.length > MAX_OUTPUT) {
            runProcess.kill("SIGKILL");
          }
        });

        const runTimeout = setTimeout(() => {
          runTimedOut = true;
          runProcess.kill("SIGKILL");
        }, 5000);

        runProcess.on("close", (runExitCode) => {
          clearTimeout(runTimeout);

          try {
            fs.rmSync(tempDirectory, {
              recursive: true,
              force: true,
            });
          } catch (cleanupError) {
            console.error(
              "Temporary file cleanup failed:",
              cleanupError
            );
          }

          if (runTimedOut) {
            return res.json({
              success: false,
              stdout: runStdout,
              stderr: runStderr,
              error: "Program execution timed out after 5 seconds.",
              exitCode: null,
              timedOut: true,
            });
          }

          return res.json({
            success: runExitCode === 0,
            stdout: runStdout,
            stderr: runStderr,
            error: null,
            exitCode: runExitCode,
            timedOut: false,
          });
        });

        runProcess.on("error", (error) => {
          clearTimeout(runTimeout);

          try {
            fs.rmSync(tempDirectory, {
              recursive: true,
              force: true,
            });
          } catch (cleanupError) {
            console.error(
              "Temporary file cleanup failed:",
              cleanupError
            );
          }

          return res.status(500).json({
            success: false,
            stdout: "",
            stderr: "",
            error: error.message,
            exitCode: null,
            timedOut: false,
          });
        });

        return;
      }

      try {
        fs.rmSync(tempDirectory, {
          recursive: true,
          force: true,
        });
      } catch (cleanupError) {
        console.error(
          "Temporary file cleanup failed:",
          cleanupError
        );
      }

      if (timedOut) {
        return res.json({
          success: false,
          stdout,
          stderr,
          error: "Compilation timed out after 5 seconds.",
          exitCode: null,
          timedOut: true,
        });
      }

      return res.json({
        success: exitCode === 0,
        stdout,
        stderr,
        error: null,
        exitCode,
        timedOut: false,
      });
    });

    process.on("error", (error) => {
      clearTimeout(timeout);

      try {
        fs.rmSync(tempDirectory, {
          recursive: true,
          force: true,
        });
      } catch (cleanupError) {
        console.error(
          "Temporary file cleanup failed:",
          cleanupError
        );
      }

      return res.status(500).json({
        success: false,
        stdout,
        stderr,
        error: error.message,
        exitCode: null,
        timedOut: false,
      });
    });
  } catch (error) {
    try {
      fs.rmSync(tempDirectory, {
        recursive: true,
        force: true,
      });
    } catch (cleanupError) {
      console.error(
        "Temporary file cleanup failed:",
        cleanupError
      );
    }

    return res.status(500).json({
      success: false,
      stdout: "",
      stderr: "",
      error: error.message,
      exitCode: null,
      timedOut: false,
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `DevSync server running on http://localhost:${PORT}`
  );
});