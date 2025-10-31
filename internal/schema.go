package internal

type Request struct {
	Name   string  `json:"name"`
	Age    int     `json:"age"`
	Height float32 `json:"height"`
	Weight float32 `json:"weight"`
}


type Result struct {
	Name   string  `json:"name"`
	Age    int     `json:"age"`
	Height float32 `json:"height"`
	Weight float32 `json:"weight"`
	IMC    float32 `json:"imc"`
	WaterConsumption float32 `json:"water_consumption"`
}
