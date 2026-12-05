const sendResponse = (
  res, 
  {
    statusCode = 200,
    success = true,
    message = "Request successful",
    data = null,
    errors = null,
  }
) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
    errors,
  });
};

export default sendResponse;