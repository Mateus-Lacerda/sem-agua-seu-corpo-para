package internal

import (
	"errors"
	"strconv"

	"github.com/gin-gonic/gin"
)

type Api struct {
	dbService *DBService
	wcService IWaterConsumptionService
}

func NewApi(dbService *DBService, wcService IWaterConsumptionService) *Api {
	return &Api{dbService: dbService, wcService: wcService}
}

func (api *Api) requireAdmin(context *gin.Context) {
	username, password, ok := context.Request.BasicAuth()
	if !ok {
		context.AbortWithError(401, errors.New("Unauthorized"))
		return
	}
	user := User{Username: username, Password: password}
	userData, err := api.dbService.AuthenticateUser(user)
	if err != nil || userData == nil {
		context.AbortWithError(401, errors.New("Invalid Password"))
		return
	}
	if userData.Username != "admin" {
		context.AbortWithError(403, errors.New("Forbidden"))
		return
	}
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
// @Success 200 {object} AuthResponse
// @Router /auth [post]
func (api *Api) AuthenticateUser(context *gin.Context) {
	var user User
	if err := context.BindJSON(&user); err != nil {
		context.AbortWithError(400, err)
		return
	}
	userData, err := api.dbService.AuthenticateUser(user)
	if err != nil || userData == nil {
		context.AbortWithError(401, errors.New("Invalid Password"))
		return
	}
	context.JSON(200, AuthResponse{
		Message:  "Authenticated",
		UserID:   userData.UserID,
		Username: userData.Username,
		IsAdmin:  userData.Username == "admin",
	})
}

// @Summary Get results for a user
// @Description Get results for a user
// @Tags User
// @Produce  json
// @Param userId path string true "User ID"
// @Success 200 {object} []Result
// @Router /user/{userId}/results [get]
func (api *Api) GetResultsForUser(context *gin.Context) {
	userIdString := context.Param("userId")
	userId, err := strconv.ParseUint(userIdString, 10, 64)
	if err != nil {
		context.AbortWithError(400, err)
		return
	}

	results, err := api.dbService.GetResultsForUser(uint(userId))
	if err != nil {
		context.AbortWithError(500, err)
		return
	}
	context.JSON(200, results)
}

// @Summary Get all users
// @Description Get all users
// @Tags User
// @Accept  json
// @Produce  json
// @Security BasicAuth
// @Success 200 {object} []ExistingUser
// @Router /admin/users [get]
func (api *Api) GetUsers(context *gin.Context) {
	api.requireAdmin(context)
	users, err := api.dbService.GetAllUsers()
	if err != nil {
		context.AbortWithError(500, err)
		return
	}
	context.JSON(200, users)
}

// @Summary Get all results
// @Description Get all results
// @Tags User
// @Accept  json
// @Produce  json
// @Security BasicAuth
// @Success 200 {object} []Result
// @Router /admin/results [get]
func (api *Api) GetResults(context *gin.Context) {
	api.requireAdmin(context)
	results, err := api.dbService.GetAllResults()
	if err != nil {
		context.AbortWithError(500, err)
		return
	}
	context.JSON(200, results)
}
