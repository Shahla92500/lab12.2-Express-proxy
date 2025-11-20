const express = require("express");
const axios = require("axios");
const jphClient = require("./clients/jphClient");
const githubClient = require('./clients/gitHubClient');
const PORT = 4000;

const app = express();

app.use(express.json()); // middle ware for POst

// ========= Middlewares ============
app.use((req, res, next) => {
  console.log(`Request: ${req.method} ${req.path}`);
  next();
});

// ============= Routes ===========
app.get("/", (req, res) => {
  res.send("Root Route!");
});

app.get("/api/comments", async (req, res) => {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/comments",
    );

    if (!response.ok) {
      throw new Error("Error fetching comments");
    }

    const data = await response.json();

    const transformedComments = data.map(
      (comment) => `${comment.email} commented: ${comment.name}`,
    );

    res.json(transformedComments);
  } catch (error) {
    console.error(error.message);
    res.status(502).json({ error: "Error fetching comments" });
  }
});

app.get("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/users/${id}`,
    );

    // Response is NOT ok (no message from the third party API)
    if (!response.status) {
      throw new Error(`Error fetching user with id: ${id}`);
    }

    // Got a message but the data/id was NOT found
    if (response.status === 404) {
      return res.status(404).json({ error: `User not found with id ${id}` });
    }

    const user = await response.json();

    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(502).json({ error: `Error fetching user with id ${id}` });
  }
});

// GET with axios /api/
app.get('/api/users', async (req, res) =>{
  try{
    const response = await axios.get('https://jsonplaceholder.typicode.com/users');
    // 3. The data is already parsed and available in `response.data`.
    res.json(response.data);
  } catch (error) {   
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data);
      res.status(error.response.status).json({ message: 'Error fetching data from external API.' });
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Network Error:', error.message);
      res.status(500).json({ message: 'A network error occurred.' });
    }
  }
});
// POST with axios /api/
app.post('/posts',async (req,res) =>{

    try{
        console.log('INCOMING DATA', req.body)
            const newPostData = req.body;

        const response = await axios.post(
       'https://jsonplaceholder.typicode.com/posts',
        newPostData,
    );
    res.status(201).json(response.data);
 
    } catch (error) {
    console.error('Error creating post:', error.message);
    res.status(500).json({ message: 'Failed to create post.' });
  }
});
/**
 * GET /api/todos
 * Returns an array of todos
 */
app.get("/api/todos", async (req, res) => {
  try {
    const response = await jphClient.get("/todos");
    res.json(response.data);
  } catch (error) {
    console.error("Error creating post:", error.message);
    res.status(500).json({ message: "Failed fetch todos." });
  }
});
/**
 * POST /api/todos
 * Create a new todo
 */
app.post("/api/todos", async (req, res) => {
  try {
    console.log('INCOMING DATA:....', req.body);

    const newTodoData = req.body;
    
    const response = await jphClient.post("/todos", newTodoData);
    res.status(201).json(response.data);

  } catch (error) {
    console.error("Error creating post:", error.message);
    res.status(500).json({ message: "Failed fetch todos." });
  }
});

//lab 12.2 Task 1=>4.1: using fetch
const BASE_URL = "https://uselessfacts.jsph.pl/api/v2/facts";
app.get('/api/funFact', async (req,res) =>{
    try{
        const apiResponse = await fetch (`${BASE_URL}/random`);
        console.log("url: ",`${BASE_URL}/random`)
        if (!apiResponse.ok) {
            throw new Error(`HTTP error! status : ${apiResponse.status}`)
        }
        const fact = await apiResponse.json();
        res.json({"fact":fact});

    } catch (error) {
        console.error ('Error fetching or transforming to facts:', error);
        res.status(500).json({message: 'Failed to fetch data from the external API.'})
    }
})
//lab 12.2 Task 4.2 , 4.3 using axios
app.get("/api/fun-fact", async (req, res) => {

    try {
        const response = await axios.get(`${BASE_URL}/random`);
        const factText = { fact : response.data.text};
        res.json(factText);
    } catch (error) {
        if (error.response) {
            console.error('API error', error.response.newPostData, error.response.data);
            res.status(error.response.status).json({ message: 'Could not fetch fun fact.' });
        }else if (error.request) {
      // The request was made but no response received
            console.error("No response received from API:", error.request);
            res.status(502).json({ message: "No response from external API." });
        } else {
            console.error('Network Error:', error.message);
            res.status(500).json({ message: 'A network error occurred.' });
        }
    }
})

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}`);
});