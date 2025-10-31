package main

import (
	"sem_agua_seu_corpo_para/docs"
	"sem_agua_seu_corpo_para/internal"
	"sem_agua_seu_corpo_para/internal/database"

	"github.com/gin-gonic/contrib/static"
	"github.com/gin-gonic/gin"
	ginSwagger "github.com/swaggo/gin-swagger"
	swaggerFiles "github.com/swaggo/files"
)


func main() {
	router := gin.Default()
	db := database.GetDB()
	dbService := internal.NewDBService(db)
	wcService := internal.NewWaterConsumptionService()
	if wcService == nil {
		panic("Failed to create water consumption service")
	}
	api := internal.NewApi(dbService, wcService)

	router.Use(static.Serve("/", static.LocalFile("./web", true)))
	apiGroup := router.Group("/api")
	{
		apiGroup.POST("/water-calculation", api.WaterCalculation)
		apiGroup.POST("/user", api.AddUser)
		apiGroup.POST("/auth", api.AuthenticateUser)
	}
	docs.SwaggerInfo.BasePath = "/api"
	router.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))
	router.Run()
}

