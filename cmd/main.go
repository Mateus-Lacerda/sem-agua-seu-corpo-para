package main

import (
	"sem_agua_seu_corpo_para/docs"
	"sem_agua_seu_corpo_para/internal"
	"sem_agua_seu_corpo_para/internal/database"

	"github.com/gin-gonic/contrib/cors"
	"github.com/gin-gonic/contrib/static"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)


// @title Water Consumption API
// @version 1.0
// @description This is a simple API to calculate water consumption.

// @contact.name Mateus Lacerda
// @contact.email mateuslacerda253@gmail.com

// @securityDefinitions.basic BasicAuth
func main() {
	router := gin.Default()

	config := cors.DefaultConfig()
	config.AllowedHeaders = []string{"Origin", "Content-Type"}
	config.AllowedMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}

	router.Use(cors.New(config))

	db := database.GetDB()
	dbService := internal.NewDBService(db)
	wcService := internal.NewWaterConsumptionService()
	if wcService == nil {
		panic("Failed to create water consumption service")
	}
	api := internal.NewApi(dbService, wcService)

	router.Use(static.Serve("/", static.LocalFile("./web/dist", true)))
	apiGroup := router.Group("/api")
	{
		apiGroup.POST("/water-calculation", api.WaterCalculation)
		apiGroup.POST("/user", api.AddUser)
		apiGroup.POST("/auth", api.AuthenticateUser)
		apiGroup.GET("/user/:userId/results", api.GetResultsForUser)
		apiGroup.GET("/admin/users", api.GetUsers)
		apiGroup.GET("/admin/results", api.GetResults)
	}
	docs.SwaggerInfo.BasePath = "/api"
	router.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))
	router.Run()
}

