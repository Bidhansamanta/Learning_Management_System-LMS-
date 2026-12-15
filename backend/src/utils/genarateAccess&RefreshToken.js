import { User } from "../models/user.model.js";

const genarateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    const refreshToken = await user.genarateRefreshToken();

    const accessToken = await user.genarateAccessToken();

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return { refreshToken, accessToken };
  } catch (error) {
    throw new ApiError(500, false, {
      error: error?.message || "Error while generating the Tokens",
    });
  }
};

export { genarateAccessAndRefreshToken };
