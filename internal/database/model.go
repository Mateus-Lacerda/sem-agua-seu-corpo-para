package database

import "gorm.io/gorm"


type Result struct {
	gorm.Model
	Name     string `gorm:"not null"`
	Weight   float64 `gorm:"not null"`
	Height   float64 `gorm:"not null"`
	Age      int `gorm:"not null"`
	IMC      float64 `gorm:"not null"`
	WaterConsumption float64 `gorm:"not null"`
}
