import bcrypt from "bcryptjs";

// Hash Password
async function hashPassword(password) {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    return hashedPassword;
  } catch (error) {
    throw new Error(`Error while hashing the password ${error?.message}`);
  }
}


// Compare Password
async function comparePassword( userPassword, dataBasePassword) {
  try {

    const isPasswordCorrect = await bcrypt.compare(
      userPassword,
      dataBasePassword,
    );

    return isPasswordCorrect;
  } catch (error) {
    throw new Error(`Error while comparing the password: ${error.message}`);
  }
}

export { hashPassword, comparePassword };
