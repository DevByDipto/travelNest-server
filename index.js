require('dotenv').config()
const express = require('express')
const app = express()
const cors = require('cors')
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser')
const port =  process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(cookieParser())
// acc:travelNest-project
//pass: QRtQ6sVA7RkPDQHy

// const veryfiJwtToken=()=>{

// }


const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@cluster0.nc8opzq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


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


app.post('/jwt',(req,res)=>{
  const {email} = req.body
if (!email) return res.status(401).send({ message: "unauthorized" });

 const jwtToken = jwt.sign({email},process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

  res.send({token: jwtToken})
})

app.get('/packages',async(req,res)=>{
const result = await packagesCollection.find().toArray()
res.send(result)

})
app.get('/', (req, res) => {
  res.send('TravelNest server is work!')

})
// app.get('/packages', (req, res) => {
//   const authHearder = req.headers.authorization
//   console.log(authHearder);
  
//   res.send({message: 'TravelNest server is work!'})

// })

  } finally {
    // await client.close();
  }
}
run().catch(console.dir);



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
