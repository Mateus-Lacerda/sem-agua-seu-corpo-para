package main

import (
	"fmt"
	"image"
	"image/color"
	_ "image/png"
	"os"
	"time"

	"github.com/hennedo/escpos"
)

func main() {
	f, err := os.OpenFile("/dev/usb/lp0", os.O_RDWR, 0600)
	if err != nil {
		println(err.Error())
	}
	defer f.Close()

	p := escpos.New(f)

	name := "Mateus Lacerda"
	idade := 20
	peso := 90.0
	altura := 1.75
	imc := imc(peso, altura)
	agua := waterAmount(imc)
	aguaLitros := agua / 1000
	p.Size(2, 2).Bold(true).Justify(escpos.JustifyCenter).Write("Sem Agua Seu Corpo Para")
	p.LineFeed()
	p.LineFeed()
	p.Size(1, 1).Bold(false).Justify(escpos.JustifyLeft).Write("Nome: " + name)
	p.LineFeed()
	p.Write("Idade: " + fmt.Sprintf("%d", idade))
	p.LineFeed()
	p.Write("Peso: " + fmt.Sprintf("%.2f", peso))
	p.LineFeed()
	p.Write("Altura: " + fmt.Sprintf("%.2f", altura))
	p.LineFeed()
	p.Write("IMC: " + fmt.Sprintf("%.2f", imc))
	p.LineFeed()
	p.Size(2, 1).Write("Consumo recomendado de água:")
	p.LineFeed()
	p.Size(2, 2).Write(fmt.Sprintf("%.2f", aguaLitros) + "L")
	p.LineFeed()
	p.LineFeed()

	imageFile, err := os.Open("UEG.png")
	originalImage, _, err := image.Decode(imageFile)
	if err != nil {
		println(err.Error())
	} else {
		smallImage := preprocessImage(originalImage, 250)
		p.Justify(escpos.JustifyCenter)
		p.PrintImage(smallImage)
	}
	p.LineFeed()

	// You need to use either p.Print() or p.PrintAndCut() at the end to send the data to the printer.
	p.PrintAndCut()
	time.Sleep(1 * time.Second)

}

func preprocessImage(img image.Image, maxWidth int) *image.Gray {
	bounds := img.Bounds()
	w, h := bounds.Dx(), bounds.Dy()
	newH := max(h * maxWidth / w, 1)

	result := image.NewGray(image.Rect(0, 0, maxWidth, newH))

	// Threshold: se o pixel NÃO for branco/transparente → vira preto
	threshold := uint32(240) // Só considera "branco" se for quase branco

	for y := range newH {
		for x := range maxWidth {
			oldX := x * w / maxWidth
			oldY := y * h / newH
			pixel := img.At(oldX, oldY)

			r, g, b, a := pixel.RGBA()

			// Se for transparente (a == 0) ou quase branco → fundo
			if a == 0 || (r>>8 > threshold && g>>8 > threshold && b>>8 > threshold) {
				result.SetGray(x, y, color.Gray{255}) // Branco = não imprime
			} else {
				result.SetGray(x, y, color.Gray{0}) // Preto = imprime
			}
		}
	}

	return result
}

func imc(peso float64, altura float64) float64 {
	return peso / (altura * altura)
}

func waterAmount(imc float64) float64 {
	return imc * 70
}
