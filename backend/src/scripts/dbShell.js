// Opens a live mongosh session against whatever MONGODB_URI/DB_NAME is in
// .env — local Mongo in dev, the real Atlas cluster once .env is set up on
// the VPS. Same command works on both; it just picks up whichever .env it's
// run next to. Requires the `mongosh` CLI to be installed on the machine
// (on the VPS: https://www.mongodb.com/docs/mongodb-shell/install/).
//
// Deliberately no shell:true — the URI contains a password that could
// contain shell-meaningful characters, and spawning without a shell passes
// it straight through as one argument instead of risking it being
// reinterpreted.
import "dotenv/config";
import { spawn } from "node:child_process";
import { DB_NAME } from "../constants.js";

const uri = `${process.env.MONGODB_URI}/${DB_NAME}`;
const child = spawn("mongosh", [uri], { stdio: "inherit" });
child.on("exit", (code) => process.exit(code ?? 0));
child.on("error", (err) => {
  console.error("Could not launch mongosh — is it installed and on PATH?");
  console.error(err.message);
  process.exit(1);
});
