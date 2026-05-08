package internal

import (
	"errors"
	"sem_agua_seu_corpo_para/internal/database"

	"gorm.io/gorm"
)

func SaveResult(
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

func AddUser(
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
) (*ExistingUser, error) {
	var u *database.User
	result := db.
		Where("username = ?", username).
		Find(&u)
	if result.Error != nil {
		return nil, result.Error
	}
	if u.Password != password {
		return nil, errors.New("invalid password")
	}
	return &ExistingUser{
		Username: u.Username,
		UserID:   u.ID,
	}, nil
}

func GetUsernameForUser(userID uint, db *gorm.DB) string {
	var u *database.User
	db.
		Where("id = ?", userID).
		Find(&u)
	return u.Username
}

func GetResultsForUser(userID uint, db *gorm.DB) ([]Result, error) {
	var dbResults []database.Result
	result := db.
		Where("user_id = ?", userID).
		Find(&dbResults)
	results := []Result{}
	for _, r := range dbResults {
		username := GetUsernameForUser(r.UserID, db)
		results = append(results, Result{
			UserID:           r.UserID,
			Name:             r.Name,
			Age:              r.Age,
			Weight:           float32(r.Weight),
			Height:           float32(r.Height),
			IMC:              float32(r.IMC),
			WaterConsumption: float32(r.WaterConsumption),
			Username:         username,
		})
	}
	return results, result.Error
}

func GetAllUsers(db *gorm.DB) ([]ExistingUser, error) {
	var users []database.User
	result := db.
		Find(&users)
	existingUsers := []ExistingUser{}
	for _, u := range users {
		existingUsers = append(existingUsers, ExistingUser{
			Username: u.Username,
			UserID:   u.ID,
		})
	}
	return existingUsers, result.Error
}

func GetAllResults(db *gorm.DB) ([]Result, error) {
	var dbResults []database.Result
	result := db.
		Order("created_at DESC").
		Find(&dbResults)
	results := []Result{}
	for _, r := range dbResults {
		username := GetUsernameForUser(r.UserID, db)
		results = append(results, Result{
			UserID:           r.UserID,
			Username:         username,
			Name:             r.Name,
			Age:              r.Age,
			Weight:           float32(r.Weight),
			Height:           float32(r.Height),
			IMC:              float32(r.IMC),
			WaterConsumption: float32(r.WaterConsumption),
		})
	}
	return results, result.Error
}
