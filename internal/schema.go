package internal

type Request struct {
	Name   string  `json:"name"`
	Age    int     `json:"age"`
	Height float32 `json:"height"`
	Weight float32 `json:"weight"`
	UserID uint    `json:"user_id"`
}

type Result struct {
	Name             string  `json:"name"`
	Age              int     `json:"age"`
	Height           float32 `json:"height"`
	Weight           float32 `json:"weight"`
	IMC              float32 `json:"imc"`
	WaterConsumption float32 `json:"water_consumption"`
	UserID           uint    `json:"user_id"`
}

type User struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

type UserCreated struct {
	Username string `json:"username"`
	UserID   uint   `json:"user_id"`
}

type Message struct {
	Message string  `json:"message"`
	Error   *string `json:"error"`
}
