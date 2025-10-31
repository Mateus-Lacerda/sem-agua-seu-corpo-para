package internal

import (
	"sem_agua_seu_corpo_para/internal/database"

	"gorm.io/gorm"
)

func SaveResultInDatabase(
	name string,
	age int,
	weight float64,
	height float64,
	imc float64,
	water_consumption float64,
	db *gorm.DB,
) error {
	r := database.Result{
		Name:             name,
		Age:              age,
		Weight:           weight,
		Height:           height,
		IMC:              imc,
		WaterConsumption: water_consumption,
	}
	return db.Save(&r).Error
}
