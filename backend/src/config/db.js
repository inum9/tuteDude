import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({
  path:"./.env"
})
const connectDb=async()=>{
  try {
      const connectionInstance=  await mongoose.connect(`${process.env.MONGO_DB_URI}`);
      console.log(`database is connected successfully ${connectionInstance.connection.host}`);
      if(!connectionInstance){
      process.exit(1)||  console.log(`error in database `);
        
      }
      

  } catch (error) {
    console.log(`error in database ${error}`);
    
  }
}
export {connectDb};
