package internal

import (
	"fmt"
	"image"
	"image/color"
	_ "image/png"
	"log/slog"
	"os"
	"sync"
	"time"

	"github.com/hennedo/escpos"
	"gorm.io/gorm"
)

type DBService struct {
	db *gorm.DB
}

func NewDBService(db *gorm.DB) *DBService {
	return &DBService{db: db}
}

func (s *DBService) SaveResult(r Result) error {
	return SaveResult(
		r.UserID,
		r.Name,
		r.Age,
		float64(r.Weight),
		float64(r.Height),
		float64(r.IMC),
		float64(r.WaterConsumption),
		s.db,
	)
}

func (s *DBService) AddUser(u User) (uint, error) {
	return AddUser(u.Username, u.Password, s.db)
}

func (s *DBService) AuthenticateUser(u User) (*ExistingUser, error) {
	return AuthenticateUser(u.Username, u.Password, s.db)
}

func (s *DBService) GetUsernameForUser(userID uint) string {
	return GetUsernameForUser(userID, s.db)
}

func (s *DBService) GetResultsForUser(userID uint) ([]Result, error) {
	return GetResultsForUser(userID, s.db)
}

func (s *DBService) GetAllUsers() ([]ExistingUser, error) {
	return GetAllUsers(s.db)
}

func (s *DBService) GetAllResults() ([]Result, error) {
	return GetAllResults(s.db)
}

type IWaterConsumptionService interface {
	AddResult(r Result)
	CalculateResult(r Request) Result
}

type WaterConsumptionService struct {
	printer escpos.Escpos
	logo    image.Image
	wg      *sync.WaitGroup
	queue   chan Result
}

type MockWaterConsumptionService struct{}

func (m *MockWaterConsumptionService) CalculateResult(r Request) Result {
	imc := imc(float64(r.Weight), float64(r.Height))
	water := waterAmount(float64(r.Weight), imc)
	result := Result{
		Name:             r.Name,
		Age:              r.Age,
		Weight:           r.Weight,
		Height:           r.Height,
		IMC:              float32(imc),
		WaterConsumption: float32(water),
		UserID:           r.UserID,
	}
	return result
}

func (m *MockWaterConsumptionService) AddResult(r Result) {}

func NewWaterConsumptionService() IWaterConsumptionService {
	smallImage, err := getUEGLogo()
	if err != nil {
		slog.Error(err.Error())
		return &MockWaterConsumptionService{}
	}
	f, err := os.OpenFile("/dev/usb/lp0", os.O_RDWR, 0600)
	if err != nil {
		slog.Error(err.Error())
		return &MockWaterConsumptionService{}
	}
	printer := escpos.New(f)

	service := &WaterConsumptionService{
		printer: *printer,
		logo:    smallImage,
	}
	service.Start()
	return service
}

func (w *WaterConsumptionService) CalculateResult(r Request) Result {
	imc := imc(float64(r.Weight), float64(r.Height))
	water := waterAmount(float64(r.Weight), imc)
	result := Result{
		Name:             r.Name,
		Age:              r.Age,
		Weight:           r.Weight,
		Height:           r.Height,
		IMC:              float32(imc),
		WaterConsumption: float32(water),
		UserID:           r.UserID,
	}
	return result
}

func (w *WaterConsumptionService) AddResult(r Result) {
	w.wg.Add(1)
	w.queue <- r
}

func (w *WaterConsumptionService) Start() {
	w.wg = &sync.WaitGroup{}
	w.queue = make(chan Result, 10)
	go w.PrintResults()
}

func (w *WaterConsumptionService) PrintResults() {
	for r := range w.queue {
		w.PrintResult(r)
		w.wg.Done()
	}
}

func (w *WaterConsumptionService) PrintResult(r Result) error {
	if w.logo == nil {
		slog.Info("Logo is nil")
		return nil
	}
	p := w.printer
	p.Size(2, 2).Bold(true).Justify(escpos.JustifyCenter).Write("Sem Agua Seu Corpo Para")
	p.LineFeed()
	p.LineFeed()
	p.Size(2, 1).Bold(false).Justify(escpos.JustifyLeft).Write("Nome: " + r.Name)
	p.LineFeed()
	p.Write("Idade: " + fmt.Sprintf("%d", r.Age))
	p.LineFeed()
	p.Write("Peso: " + fmt.Sprintf("%.2f", r.Weight))
	p.LineFeed()
	p.Write("Altura: " + fmt.Sprintf("%.2f", r.Height))
	p.LineFeed()
	p.Write("IMC: " + fmt.Sprintf("%.2f", r.IMC))
	p.LineFeed()
	p.Write("Consumo recomendado de agua:")
	p.LineFeed()
	p.Size(2, 2).Write(fmt.Sprintf("%.2f", r.WaterConsumption/1000) + "L")
	p.LineFeed()
	p.LineFeed()

	p.Justify(escpos.JustifyCenter)
	p.PrintImage(w.logo)
	p.LineFeed()

	p.PrintAndCut()
	time.Sleep(1 * time.Second)
	return nil
}

func getUEGLogo() (*image.Gray, error) {
	imageFile, err := os.Open("assets/UEG.png")
	if err != nil {
		slog.Error("Error opening logo", "error", err)
		return nil, err
	}
	originalImage, _, err := image.Decode(imageFile)
	if err != nil {
		slog.Error(err.Error())
		return nil, err
	}
	smallImage := preprocessImage(originalImage, 250)
	return smallImage, nil
}

func preprocessImage(img image.Image, maxWidth int) *image.Gray {
	bounds := img.Bounds()
	w, h := bounds.Dx(), bounds.Dy()
	newH := max(h*maxWidth/w, 1)

	result := image.NewGray(image.Rect(0, 0, maxWidth, newH))

	threshold := uint32(240)

	for y := range newH {
		for x := range maxWidth {
			oldX := x * w / maxWidth
			oldY := y * h / newH
			pixel := img.At(oldX, oldY)

			r, g, b, a := pixel.RGBA()

			if a == 0 || (r>>8 > threshold && g>>8 > threshold && b>>8 > threshold) {
				result.SetGray(x, y, color.Gray{255})
			} else {
				result.SetGray(x, y, color.Gray{0})
			}
		}
	}

	return result
}

func imc(peso float64, altura float64) float64 {
	return peso / (altura * altura)
}

func waterAmount(weight float64, imc float64) float64 {
	return weight * 35
}

var _ IWaterConsumptionService = &WaterConsumptionService{}
var _ IWaterConsumptionService = &MockWaterConsumptionService{}
