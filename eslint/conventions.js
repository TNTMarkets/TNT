const parentImports = {
  regex: "^\\.\\./",
  message: "Import through #app/, #modules/... instead of ../",
};
const envImports = ["node:process", "process"].map((name) => ({
  name,
  importNames: ["env"],
  message: "Only the code that starts a process reads env; pass config in",
}));
const memoImports = [
  {
    name: "react",
    importNames: ["useMemo", "useCallback"],
    message: "React Compiler memoizes for you",
  },
];
const playwrightImports = [
  {
    name: "@playwright/test",
    message:
      "Import test and expect from e2e/test.ts, which adds the console check",
  },
];

const restrictedImports = (...paths) => [
  "error",
  { paths: paths.flat(), patterns: [parentImports] },
];

const importMetaEnv = {
  selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
  message: envImports[0].message,
};

const indexSchemaMessage =
  "A module's tables are private: share functions, not schema.ts";
const foreignKeysMessage =
  "foreign-keys.ts shares column functions only, so tables stay private";

const envReaders = [
  "apps/api/src/main.ts",
  "apps/api/src/migrate.ts",
  "apps/api/src/seed.ts",
  "apps/**/*.config.ts",
];

export const conventions = [
  {
    files: ["apps/**/*.{ts,tsx}"],
    ignores: envReaders,
    rules: {
      "no-restricted-imports": restrictedImports(envImports),
      "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: envImports[0].message },
      ],
    },
  },
  {
    files: envReaders,
    rules: { "no-restricted-imports": restrictedImports() },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": restrictedImports(envImports, memoImports),
    },
  },
  {
    files: ["apps/api/src/modules/*/index.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ":matches(ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration)[source.value=/schema\\.ts$/]",
          message: indexSchemaMessage,
        },
      ],
    },
  },
  {
    files: ["apps/api/src/modules/*/foreign-keys.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          "ExportAllDeclaration",
          "ExportDefaultDeclaration",
          "ExportNamedDeclaration[declaration=null]",
          "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[init.type!=/^(Arrow)?FunctionExpression$/]",
        ].map((selector) => ({ selector, message: foreignKeysMessage })),
      ],
    },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    ignores: ["apps/web/src/main.tsx"],
    rules: { "no-restricted-syntax": ["error", importMetaEnv] },
  },
  // A later block replaces no-restricted-syntax, so it repeats the env selector
  {
    files: ["apps/web/src/**/*.tsx"],
    ignores: ["apps/web/src/main.tsx", "apps/web/src/**/*.stories.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        importMetaEnv,
        {
          selector: "JSXText[value=/\\S/]",
          message: "UI text goes through useTranslation",
        },
      ],
    },
  },
  {
    files: ["apps/web/e2e/**/*.ts"],
    ignores: ["apps/web/e2e/test.ts", "apps/web/e2e/playwright.config.ts"],
    rules: {
      "no-restricted-imports": restrictedImports(envImports, playwrightImports),
    },
  },
];
