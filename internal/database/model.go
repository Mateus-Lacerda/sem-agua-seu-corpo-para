package database

import "gorm.io/gorm"


type Result struct {
	gorm.Model
	UserID   uint `gorm:"not null"`
	Name     string `gorm:"not null"`
	Weight   float64 `gorm:"not null"`
	Height   float64 `gorm:"not null"`
	Age      int `gorm:"not null"`
	IMC      float64 `gorm:"not null"`
	WaterConsumption float64 `gorm:"not null"`

	User User `gorm:"foreignKey:UserID"`
}

type User struct {
	gorm.Model
	Username string `gorm:"not null;unique"`
	Password string `gorm:"not null"`

	Results []Result `gorm:"foreignKey:UserID"`
}
