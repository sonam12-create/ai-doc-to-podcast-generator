----Design Note----
** Architecture Pattern **

For this project, I chose the Plan-and-Execute architecture along with a Reflection step. Instead of asking the AI to generate the entire podcast in one go, I divided the work into three stages. The Planner Agent first creates an outline of the podcast. The Executor Agent then generates each section one by one using only the relevant information retrieved from the uploaded document. Finally, the Reflection Agent reviews the complete transcript to improve clarity and remove any unsupported information before it is converted into audio.

I chose this approach because it makes the generation process more organized and easier to understand. Each agent has a single responsibility, which also makes debugging and testing much simpler. Compared to generating everything in one prompt, this approach produces a more structured and consistent podcast.

** Failure Encountered **

One issue I faced was that the Planner Agent sometimes returned normal text instead of the expected JSON outline. This caused the application to fail while reading the response. To debug the issue, I logged the raw response from the language model and found that the model was not following the required format. I fixed this by making the system prompt much stricter and improving the parser so that it could handle small formatting issues without stopping the entire pipeline. This taught me that AI responses should always be validated instead of being trusted directly.

** Design Trade-off **

For the RAG implementation, I chose to use an in-memory vector store instead of a vector database like ChromaDB. This keeps the project simple, free to run, and easy to explain. The document is converted into vectors, stored in memory, and the most relevant chunks are retrieved using cosine similarity. While this approach is not as powerful as a production-ready vector database, it is sufficient for demonstrating how RAG works and meets the goals of this assignment.