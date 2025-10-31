package internal

import (
	"sem_agua_seu_corpo_para/internal/database"

	"gorm.io/gorm"
)

func SaveResultInDatabase(
	userId uint,
	name string,
	age int,
	weight float64,
	height float64,
	imc float64,
	water_consumption float64,
	db *gorm.DB,
) error {
	r := database.Result{
		UserID:           userId,
		Name:             name,
		Age:              age,
		Weight:           weight,
		Height:           height,
		IMC:              imc,
		WaterConsumption: water_consumption,
	}
	return db.Save(&r).Error
}

func AddUserInDatabase(
	username string,
	password string,
	db *gorm.DB,
) (uint, error) {
	u := database.User{
		Username: username,
		Password: password,
	}
	return u.ID, db.Save(&u).Error
}

func AuthenticateUser(
	username string,
	password string,
	db *gorm.DB,
) (bool, error) {
	var u *User
	result := db.
		Where("username = ?", username).
		Find(&u)
	return u.Password == password, result.Error
}
