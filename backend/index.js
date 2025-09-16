import {connectDb} from "./src/config/db.js";
import { app } from "./src/utils/app.js";
const port=process.env.PORT;


connectDb().then(
    ()=>{
        app.listen(port,()=>{
            console.log(`server is running on port ${port}`);
            
        })
    }
)