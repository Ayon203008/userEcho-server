const cors = require('cors')
const express = require('express')
const app = express()
const port = process.env.PORT || 3000
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config()

//midlle ware
app.use(cors())
app.use(express.json())


const uri = 'mongodb+srv://ServiceSystem:DaV2HYpdks4afmit@cluster0.gdkg7rw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';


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

    const servicesCollection = client.db('ServiceSystem').collection('services')
    const reviewsCollection = client.db('ServiceSystem').collection('reviews')



    // get services for home page
    app.get('/services/home', async (req, res) => {
      const cursor = servicesCollection.find().limit(6)
      const result = await cursor.toArray()
      res.send(result)
    })


    app.get('/allServices', async (req, res) => {
      const cursor = servicesCollection.find()
      const result = await cursor.toArray()
      res.send(result)
    })


    // delete my review 

    app.delete('/reviews/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await reviewsCollection.deleteOne(query)
      res.send(result)
    })

    //delete myservice

    app.delete('/services/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await servicesCollection.deleteOne(query)
      res.send(result)
    })



    // get specific service for ServiceDetails page

    app.get('/services/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await servicesCollection.findOne(query)
      res.send(result)
    })

    //updated services here
    app.put('/services/:id', async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const result = await servicesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData }
      );
      res.send(result);
    });

    //get particular review for updateReview page

    app.get('/reviews/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await reviewsCollection.findOne(query)
      res.send(result)
    })

    // for serach data for all services
    app.get('/searchServices', async (req, res) => {
      const query = req.query.q;
      const searchRegex = new RegExp(query, 'i');

      const result = await servicesCollection.find({
        $or: [
          { title: searchRegex },
          { category: searchRegex },
          { company: searchRegex }
        ]
      }).toArray();

      res.send(result);
    });

    //update particular data for updatereview page

    app.put('/reviews/:id', async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;
      const result = await reviewsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedData }
      )
      res.send(result)
    })

    // get all services for AllServices page
    app.get('/services/all', async (req, res) => {
      const cursor = servicesCollection.find()
      const result = await cursor.toArray()
      res.send(result)
    })

    //post reviews in reviewPage

    app.post('/reviews', async (req, res) => {
      const reviews = req.body;
      const result = await reviewsCollection.insertOne(reviews)
      res.send(result)
    })

    // post add services

    app.post('/services', async (req, res) => {
      const addServices = req.body
      const result = await servicesCollection.insertOne(addServices)
      res.send(result)
    })

    //..............................................................................................


    //get myreviews for Myreview Section

    app.get('/reviews',async (req, res) => {
      const email = req.query.email;
   
      const query = {
        applicant: email
      }
      const result = await reviewsCollection.find(query).toArray()
      for (const reviews of result) {
        const reviewId = reviews.id;
        const reviewQuery = { _id: new ObjectId(reviewId) }
        const review = await servicesCollection.findOne(reviewQuery)
        reviews.title = review.title

      }
      res.send(result)
    })


    // get postedServics by the user 

    app.get('/postedServices',async (req, res) => {

     const email = req.query.email;

      const query = {
        User_email: email
      }
      const result = await servicesCollection.find(query).toArray()
      res.send(result)

    })

    // fileter the data
    app.get('/servicesFilter', async (req, res) => {
      const category = req.query.category;

      let query = {};
      if (category) {
        query.category = category;
      }

      const result = await servicesCollection.find(query).toArray();
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }

}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})