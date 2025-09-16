import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js ";
import { ApiResponse } from "../utils/ApiResponse.js";
import User from "../models/user.model.js";

const options = {
  httpOnly: true,
  secure: true,
};
export const generateAccessAndRefreshTokens = async (userId) => {
  // 1) Validate inputs
  if (!userId) throw new Error('Missing userId');

  // 2) Validate envs early
  const required = [
    'ACCESS_TOKEN_SECRET',
    'ACCESS_TOKEN_EXPIRY',
    'REFRESH_TOKEN_SECRET',
    'REFRESH_TOKEN_EXPIRY',
  ];
  for (const k of required) {
    if (!process.env[k]) throw new Error(`Missing env ${k}`);
  }

  // 3) Load a full Mongoose document (no .lean())
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  // 4) Generate tokens
  let accessToken = null;
  let refreshToken = null;
  try {
    accessToken = user.generateAccessToken();
    refreshToken = user.generateRefreshToken();
  } catch (e) {
    throw new Error(`jwt.sign failed: ${e.message}`);
  }

  // 5) Validate tokens are well-formed JWTs
  const ok =
    typeof accessToken === 'string' &&
    typeof refreshToken === 'string' &&
    accessToken.split('.').length === 3 &&
    refreshToken.split('.').length === 3;

  if (!ok) throw new Error('Token generation returned malformed/empty values');

  // 6) Persist refresh token on user
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

const registerUser = asyncHandler(async (req, res) => {
  // taking details from the user model
  const { name, email, password } = req.body;
  if ([name, email, password].some((field) => field.trim() == "")) {
    throw new ApiError(401, "please fill  all details ");
  }
  const ifUserRegistred = await User.findOne({ email });
  if (ifUserRegistred) {
    throw new ApiError(402, "user is already registred,please login ");
  }
  const creaingUser = await User.create({
    name,
    email,
    password,
  });
  if (!creaingUser) {
    throw new ApiError(401, "user is not created successfully");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, creaingUser, "user created successfully!!"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(401, 'email or password is incorrect');

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, 'user is not loggedin');

  const ok = await user.isPasswordCorrect(password);
  if (!ok) throw new ApiError(401, 'password is not correct!');

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id); // FIX: await and names

  if (!accessToken || !refreshToken || accessToken.split('.').length !== 3 || refreshToken.split('.').length !== 3) {
    throw new ApiError(500, 'Token generation failed');
  }

  const cookieOptions = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' };
  res
    .status(200)
    .cookie('accessToken', accessToken, cookieOptions)   // FIX: names
    .cookie('refreshToken', refreshToken, cookieOptions) // FIX: names
    .json(
     new ApiResponse(200,{
      user:user,accessToken,refreshToken
     },"user is loggedIn successfully")
    );
});
const logOutuser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    }
  );
   return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken",options)
    .json(new ApiResponse(200, {}, "User logged Out"))

});
export { registerUser, loginUser,logOutuser };