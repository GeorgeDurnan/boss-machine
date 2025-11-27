const express = require('express');
const apiRouter = express.Router();
const {
    createMeeting,
    getAllFromDatabase,
    getFromDatabaseById,
    addToDatabase,
    updateInstanceInDatabase,
    deleteFromDatabasebyId,
    deleteAllFromDatabase,
} = require("./db.js")
const checkMillionDollarIdea = require("./checkMillionDollarIdea.js")
//middleware
const getUrlArray = (req, res, next) => {
    req.urlArray = req.url.split("/").slice(1)
    next()
}
apiRouter.use(getUrlArray)
const arrayOfLinks = ["/minions", "/ideas", "/meetings"]
// Middleware to add instance to database

//middleware to get all instances from database
const handleGetAll = (req, res, next) => {
    res.status(200).send(getAllFromDatabase(req.urlArray[0]))
}
const handlePost = (req, res, next) => {
    req.instance = addToDatabase(req.urlArray[0], req.body)
    req.success = [201, req.instance]
    next()
}

const handleGetId = (req, res, next) => {
    req.instance = getFromDatabaseById(req.urlArray[0], req.urlArray[1])
    req.success = [200, req.instance]
    next()
}
const handlePutId = (req, res, next) => {
    req.instance = updateInstanceInDatabase(req.urlArray[0], req.body)
    req.success = [203, req.instance]
    next()
}
const checkAndSend = (req, res, next) => {
    if (req.instance == null || req.instance == false) {
        res.status(404).send("Not found")
    } else {
        res.status(req.success[0]).send(req.success[1])
    }
}
const handleDeleteAll = (req, res, next) => {
    deleteAllFromDatabase(req.urlArray[0])
    req.instance = true
    req.success = [204, "No Content"]
    next()
}
const handleDeleteId = (req, res, next) => {
    req.instance = deleteFromDatabasebyId(req.urlArray[0], req.urlArray[1])
    req.success = [204, "No Content"]
    next()
}
const createMeet = (req, res, next) => {
    req.body = createMeeting(req.body)
    next()
}



//get all minions
apiRouter.get("/minions", handleGetAll, (req, res, next) => {
})
//create new minion
apiRouter.post("/minions", handlePost, checkAndSend, (req, res, next) => {
})
apiRouter.get("/minions/:minionId", handleGetId, checkAndSend, (req, res, next) => {
})
apiRouter.put("/minions/:minionId", handlePutId, checkAndSend, (req, res, next) => {
})
apiRouter.delete("/minions/:minionId", handleDeleteId, checkAndSend, (req, res, next) => {
})
//work
apiRouter.get("/minions/:minionId/work", (req, res, next) => {
    let data = (getAllFromDatabase("work"))
    req.instance = data.filter((minion) => {
        return minion.id === req.params.minionId
    })
    req.success = [200, req.instance]
    next()
}, checkAndSend)
apiRouter.post("/minions/:minionId/work", (req, res, next) => {
    req.urlArray[0] = "work"
    req.body.minionId = req.params.minionId
    next()
}, handlePost, checkAndSend)
apiRouter.put("/minions/:minionId/work/:workId", (req, res, next) => {
    
    if (isNaN(req.urlArray[3] || isNaN(req.urlArray[1]))) {
        res.status(404).send()
    }
    req.body.id = req.urlArray[1]
    req.body.minionId = req.urlArray[3]
    req.instance = updateInstanceInDatabase(req.urlArray[2], req.body)
    req.success = [203, req.instance]
    if (req.instance == false) {
        res.status(404).send("Not found")
    } else if (req.instance == null){
         res.status(400).send("Bad Request")

    } else {
        res.status(req.success[0]).send(req.success[1])
    }

}, handlePutId, checkAndSend)
apiRouter.delete("/minions/:minionId/work/:workId", (req, res, next) => {
    req.urlArray[0] = "work"
    req.body.id = req.urlArray[1]
    req.body.minionId = req.urlArray[3]
    next()
}, handleDeleteId, checkAndSend)
//ideas
apiRouter.get("/ideas", handleGetAll, (req, res, next) => {
})
apiRouter.post("/ideas", checkMillionDollarIdea, handlePost, checkAndSend, (req, res, next) => {
})
apiRouter.get("/ideas/:ideaId", handleGetId, checkAndSend, (req, res, next) => {
})
apiRouter.put("/ideas/:ideaId", handlePutId, checkAndSend, (req, res, next) => {
})
apiRouter.delete("/ideas/:ideaId", handleDeleteId, checkAndSend, (req, res, next) => {
})
apiRouter.get("/meetings", handleGetAll, (req, res, next) => {
})
apiRouter.post("/meetings", createMeet, handlePost, checkAndSend, (req, res, next) => {

})
apiRouter.delete("/meetings", handleDeleteAll, checkAndSend, (req, res, next) => {
})

module.exports = apiRouter;
