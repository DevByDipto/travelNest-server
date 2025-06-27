const express = require('express')
const app = express()
const cors = require('cors')
const cookieParser = require('cookie-parser')
const port =  process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(cookieParser())
// acc:travelNest-project
//pass: QRtQ6sVA7RkPDQHy

// console.log(process.env);
// console.log(process.env.MONGO_PASS);

const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = `mongodb+srv://travelNest:WwTjsQX2ZgheUPOQ@cluster0.nc8opzq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    await client.db("travelNest").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!")
    const packagesCollection = client.db('travelNest').collection("packages")
    const bookingsCollection = client.db('travelNest').collection("bookings")

app.get('/', (req, res) => {
  res.send('TravelNest server is work!')

})

  } finally {
    // await client.close();
  }
}
run().catch(console.dir);



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
