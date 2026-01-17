import express = require('express');
import cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_, res ) => {
    res.json({status: 'ok'});
})

export = app;

