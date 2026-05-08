package database

import (
	"log"
	"log/slog"
	"os"
	"time"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

const dbPath = "./sascp.db"


// Will test if the database is working
func testDB() {
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		slog.Info("Error connecting to database", "err", err)
		panic("Database did not load successfully, shutting down now.")
	}

	slog.Info("Connected to database")

	var sqliteVersion string

	err = db.Raw("select sqlite_version()").Scan(&sqliteVersion).Error

	if err != nil {
		slog.Info("Error querying database", "err", err)
		return
	}
	slog.Info("SQLite Version", "version", sqliteVersion)

}

func getDevLogger() *logger.Interface {
	newLogger := logger.New(
		log.New(os.Stdout, "\r\n", log.LstdFlags), // io writer
		logger.Config{
			SlowThreshold: time.Second,
			LogLevel:      logger.Info,
			Colorful:      true,
		},
	)
	return &newLogger
}

// Returns the database or panics if there is an error
func GetDB() *gorm.DB {
	testDB()
	newLogger := getDevLogger()
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger: *newLogger,
	})
	if err != nil {
		panic("Database did not load successfully, shutting down now.")
	}
	createTables(db)
	return db
}

// Creates all tables in the database
func createTables(db *gorm.DB) {
	db.AutoMigrate(&Result{})
	db.AutoMigrate(&User{})
	db.Save(&User{Username: "admin", Password: "admin"})

	slog.Info("Tables created")
}

