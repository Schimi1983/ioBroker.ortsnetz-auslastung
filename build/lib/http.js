"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var http_exports = {};
__export(http_exports, {
  MAX_ANSWER_BYTES: () => MAX_ANSWER_BYTES,
  TimeoutError: () => TimeoutError,
  checkReachable: () => checkReachable,
  postText: () => postText
});
module.exports = __toCommonJS(http_exports);
var http = __toESM(require("node:http"));
var https = __toESM(require("node:https"));
class TimeoutError extends Error {
  /**
   * Creates the error.
   *
   * @param ms timeout in milliseconds
   */
  constructor(ms) {
    super(`no answer within ${Math.round(ms / 1e3)} s`);
    this.name = "TimeoutError";
  }
}
const MAX_ANSWER_BYTES = 64 * 1024;
function postText(url, body, headers, timeoutMs) {
  const client = url.startsWith("http:") ? http : https;
  return new Promise((resolve, reject) => {
    let timer = void 0;
    const fail = (e) => {
      clearTimeout(timer);
      reject(e);
    };
    const req = client.request(
      url,
      {
        method: "POST",
        headers: { ...headers, "Content-Length": Buffer.byteLength(body) },
        // No keep-alive: one request every 5 minutes, an idle socket would only hold memory.
        agent: false
      },
      (res) => {
        const chunks = [];
        let size = 0;
        res.on("data", (chunk) => {
          if (size < MAX_ANSWER_BYTES) {
            chunks.push(chunk);
            size += chunk.length;
          }
        });
        res.on("end", () => {
          var _a;
          clearTimeout(timer);
          resolve({
            status: (_a = res.statusCode) != null ? _a : 0,
            text: Buffer.concat(chunks).toString("utf8", 0, Math.min(size, MAX_ANSWER_BYTES))
          });
        });
        res.on("error", fail);
      }
    );
    timer = setTimeout(() => req.destroy(new TimeoutError(timeoutMs)), timeoutMs);
    req.on("error", fail);
    req.end(body);
  });
}
function checkReachable(url, timeoutMs) {
  const client = url.startsWith("http:") ? http : https;
  return new Promise((resolve) => {
    const req = client.request(url, { method: "HEAD", agent: false, timeout: timeoutMs }, (res) => {
      res.resume();
      resolve(null);
    });
    req.on("timeout", () => req.destroy(new TimeoutError(timeoutMs)));
    req.on("error", (e) => resolve(e.message));
    req.end();
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MAX_ANSWER_BYTES,
  TimeoutError,
  checkReachable,
  postText
});
//# sourceMappingURL=http.js.map
