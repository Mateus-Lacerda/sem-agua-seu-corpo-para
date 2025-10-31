package internal

import (
	"errors"

	"github.com/gin-gonic/gin"
)

type Api struct {
	dbService *DBService
	wcService *WaterConsumptionService
}

func NewApi(dbService *DBService, wcService *WaterConsumptionService) *Api {
	return &Api{dbService: dbService, wcService: wcService}
}

// @Summary Send the main request
// @Description Send the main request
// @Tags Water Calculation
// @Accept  json
// @Produce  json
// @Param request body Request true "Request"
// @Success 200 {object} Result
// @Router /water-calculation [post]
func (api *Api) WaterCalculation(context *gin.Context) {
	var request Request
	if err := context.BindJSON(&request); err != nil {
		context.AbortWithError(400, err)
		return
	}
	result := api.wcService.CalculateResult(request)
	context.JSON(200, result)
	api.wcService.AddResult(result)
	api.dbService.SaveResult(result)
}

// @Summary Add a new user
// @Description Add a new user
// @Tags User
// @Accept  json
// @Produce  json
// @Param user body User true "User"
// @Success 200 {object} UserCreated
// @Router /user [post]
func (api *Api) AddUser(context *gin.Context) {
	var user User
	if err := context.BindJSON(&user); err != nil {
		context.AbortWithError(400, err)
		return
	}
	userId, err := api.dbService.AddUser(user)
	if err != nil {
		context.AbortWithError(500, err)
		return
	}
	context.JSON(200, UserCreated{Username: user.Username, UserID: userId})
}

// @Summary Authenticate a user
// @Description Authenticate a user
// @Tags User
// @Accept  json
// @Produce  json
// @Param user body User true "User"
// @Success 200 {object} Message
// @Router /auth [post]
func (api *Api) AuthenticateUser(context *gin.Context) {
	var user User
	if err := context.BindJSON(&user); err != nil {
		context.AbortWithError(400, err)
		return
	}
	isAuthenticated, err := api.dbService.AuthenticateUser(user)
	if err != nil || !isAuthenticated {
		context.AbortWithError(401, errors.New("Invalid Password"))
		return
	}
	context.JSON(200, Message{Message: "Authenticated"})
}
