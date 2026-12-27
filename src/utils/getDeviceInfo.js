import Bowser from "bowser";

const getDeviceInfo = (req) => {
  const userAgent = req.get("user-agent") || "";
  const ua = userAgent ? Bowser.parse(userAgent) : null;

  return {
    browser: ua?.browser.name || "Unknown",
    os: ua?.os.name || "Unknown",
    deviceType: ua?.platform.type || "unknown",
    appName: req.get("x-app-name") || null,
    userAgent,
    ip: req.ip,
  };
};

export default getDeviceInfo;