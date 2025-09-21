// create-structure.js
const fs = require("fs");
const path = require("path");

const structure = {
  "index.html": "",
  "package.json": "",
  "postcss.config.js": "",
  "tailwind.config.js": "",
  "src": {
    "App.jsx": "",
    "index.css": "",
    "main.jsx": "",
    "components": {
      "AuthModal.jsx": "",
      "CallToAction.jsx": "",
      "FilterBar.jsx": "",
      "Header.jsx": "",
      "HeroImage.jsx": "",
      "PrivateRoute.jsx": "",
      "ReportCard.jsx": "",
      "WelcomeMessage.jsx": "",
      "ui": {
        "alert-dialog.jsx": "",
        "button.jsx": "",
        "toast.jsx": "",
        "toaster.jsx": "",
        "use-toast.js": ""
      }
    },
    "contexts": {
      "AuthContext.jsx": "",
      "LanguageContext.jsx": "",
      "SupabaseAuthContext.jsx": "",
      "ThemeContext.jsx": ""
    },
    "lib": {
      "utils.js": ""
    },
    "pages": {
      "AccountReportsPage.jsx": "",
      "AdminPage.jsx": "",
      "HomePage.jsx": "",
      "NotificationsPage.jsx": "",
      "PostDetailPage.jsx": "",
      "ReportPage.jsx": ""
    }
  }
};

function createStructure(basePath, obj) {
  for (const name in obj) {
    const fullPath = path.join(basePath, name);
    if (typeof obj[name] === "object") {
      // Dossier
      fs.mkdirSync(fullPath, { recursive: true });
      createStructure(fullPath, obj[name]);
    } else {
      // Fichier
      fs.writeFileSync(fullPath, obj[name]);
    }
  }
}

createStructure(process.cwd(), structure);

console.log("✅ Structure créée !");
