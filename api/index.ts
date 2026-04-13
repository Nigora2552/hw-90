import express from "express";
import cors from "cors";
import expressWs from "express-ws";

const app = express();
expressWs(app)
const port = 8008;
app.use(cors());


app.listen(port, () => {
    console.log('Server start on port', port);
})