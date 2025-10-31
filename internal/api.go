package internal

import (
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
