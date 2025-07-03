require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(cookieParser());
// acc:travelNest-project
//pass: QRtQ6sVA7RkPDQHy

const verifyJWT = (req, res, next) => {
  const authHeaders = req.headers.authorization;
  if (!authHeaders || !authHeaders.startsWith("Bearer")) {
    return res.status(401).send({ message: "unauthorized access" });
  }
  const token = authHeaders.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "unauthorized access" });
    }

    req.validaitEmail = decoded.email;

    next();
  });
};

const checkEmailPermission = (req, res, next) => {
  const email = req.query.email;
  
  if (email !== req.validaitEmail)
    return res.status(403).send({ message: "Forbidden  access" });
  next();
};

// let verifyUserAccess=(req,res,next)=>{
// verifyJWT(req,res,()=>{
// checkEmailPermission(req,res,next)
// })
// }


//commit :
//feat(server): add route to get all packages from DB
//create secured DELETE /packages/:id endpoint with JWT + email check

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@cluster0.nc8opzq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // await client.connect();
    // await client.db("travelNest").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
    const packagesCollection = client.db("travelNest").collection("packages");
    const bookingsCollection = client.db("travelNest").collection("bookings");

    // Generate JWT token for authenticated user
    app.post("/jwt", (req, res) => {
      const { email } = req.body;
      if (!email) return res.status(401).send({ message: "unauthorized" });
      const jwtToken = jwt.sign({ email }, process.env.JWT_SECRET_KEY, {
        expiresIn: "1h",
      });
      res.send({ token: jwtToken });
    });

    // Tour Packages API Routes

    // Get all tour packages (Public route)
    app.get("/packages", async (req, res) => {
      const result = await packagesCollection.find().toArray();
      
      // verifyUserAccess=(req,res, )
      res.send(result);
    });





    // Add a new tour package (Only for authenticated guide)
    app.post("/packages",verifyJWT, checkEmailPermission, async (req, res) => {
      const packageData = req.body;
      const result = await packagesCollection.insertOne(packageData);
      res.send(result);
    });

    // Get logged-in guide’s tour packages
    app.get(
      "/my-Packages",
   verifyJWT, checkEmailPermission,
      async (req, res) => {
        const email = req.query.email;
        const  id  = req.query.id

        let query = {};
        query = { guide_email: email };
        
        if (id) {
          query = { _id: new ObjectId(id) };
          const result = await packagesCollection.findOne(query)

         return res.send(result);
        }
        const result = await packagesCollection.find(query).toArray();

        res.send(result);
      }
    );

    //

    app.get('/packages/search',async(req,res)=>{
      const queryText = req.query.query
// console.log(queryText);

  //       if (!queryText) {
  //   return res.status(400).send({ message: "Query required" });
  // }
const searchRegex = new RegExp(queryText,"i")
const result = await packagesCollection.find({tour_name:{$regex: searchRegex}}).toArray()
// console.log(result);

      res.send(result)
    })

    // Delete a tour package added by the logged-in guide
    app.delete(
      "/packages/:id",
     verifyJWT, checkEmailPermission,
      async (req, res) => {
        const { id } = req.params;
        const query = { _id: new ObjectId(id) };
        const result = await packagesCollection.deleteOne(query);
        res.send(result);
      }
    );

    // update a tour package added by the logged-in guide
    app.put('/tour-packages/:id',verifyJWT,checkEmailPermission,async(req,res)=>{
    const id = req.params.id
    const filter = {_id: new ObjectId(id)}
    const options = { upsert: true };
    const packageData  = req.body
    const updatePackage = { $set:packageData}
    const result = await packagesCollection.updateOne(filter, updatePackage, options);    
    res.send(result)
    })

    // Tour Packages API Routes

    //Book a new tour package
    app.post('/bookings',verifyJWT,checkEmailPermission,async(req,res)=>{
const bookedTour  = req.body;
      const bookingResult = await bookingsCollection.insertOne(bookedTour);
    const  packageId = bookedTour.package_id
    // console.log(packageId);
    if(packageId){
const countUpdateResult = await packagesCollection.updateOne( 
     { _id: new ObjectId(packageId) },
    {$inc:{bookingCount: 1}}
    )
    }
      res.send(bookingResult);
    })

//Get all tour booking packages (Public route)
app.get('/bookings',verifyJWT,checkEmailPermission,async(req,res)=>{
const email = req.query.email
const query = {user_email: email}
let packages = await packagesCollection.find().toArray()
  let myBookedTours = await bookingsCollection.find(query).toArray()
// console.log(packages[1].departure_location);

 const mergedTours = myBookedTours.map((booking,index )=> {
  const matchedPackage = packages.find((pkg) =>   pkg.tour_name.trim().toLowerCase().split(' ').join('') === booking.tour_name.trim().toLowerCase().split(' ').join('') );

// console.log(booking);

  // console.log(matchedPackage.departure_location,);
  // console.log("inside loop ",packages[1].departure_location);
  // console.log(matchedPackage);
  

 
  return {
    ...booking,  
   tour_name:matchedPackage?.tour_name || 'N/A',
   guide_name:matchedPackage?.guide_name || 'N/A',
   guide_contact_no:matchedPackage?.guide_contact_no || 'N/A',
departure_date:matchedPackage?.departure_date || 'N/A',
departure_location:matchedPackage?.departure_location || 'N/A',
duration:matchedPackage?.duration || 'N/A',
destination:matchedPackage?.destination || 'N/A',

  };
});
// console.log(mergedTours);

res.send(mergedTours);
  })

//update a tour booking status added by the logged-in guide
app.patch("/booking/:id",verifyJWT,checkEmailPermission,async(req,res)=>{
 const id = req.params.id
//  console.log(id);
 
    const filter = {_id: new ObjectId(id)}
    const packageData  = req.body
    // console.log(packageData);
    
    const updatePackage = {$set:packageData}
    const result = await bookingsCollection.updateOne(filter, updatePackage);    
    res.send(result)
})


  } finally {
    // await client.close();
  }
}
run().catch(console.dir);
app.get("/", (req, res) => {
  res.send("TravelNest server is work!");
});
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});




// pkg.tour_name === booking.tour_name