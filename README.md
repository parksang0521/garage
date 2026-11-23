# GARAGE — 슈퍼카 컨피규레이터

브라우저에서 차량을 고르고 도장·휠·브레이크·스포일러·라이트·윈도 틴트를 바꿔보는 3D 컨피규레이터입니다 (three.js).

- 차량 8종: 458 Spider, Aventador SVJ, Temerario, Gallardo, F40, 911 Turbo (930), Concept GT, Terzo Millennio
- 실사 HDR 환경 5종 + 스튜디오 2종, AO·블룸 후처리, 접지 그림자, 사진 모드

비공식 팬 프로젝트이며 어떤 자동차 제조사와도 관련이 없습니다. 상표 무단 사용을 피하기 위해 모델에 들어 있던 로고·엠블럼·레터링·번호판·타이어 브랜드 문구는 페이지에서 숨기거나 지워서 표시합니다.

## 3D 모델 크레딧 / 라이선스

모든 모델은 웹용으로 변환(압축 해제·크기·방향 조정)되었습니다.

| 차량 | 원본 | 작성자 | 라이선스 |
|---|---|---|---|
| 458 Spider | [Ferrari 458 Italia](https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6) (three.js 예제 배포본) | vicent091036 | CC BY 4.0 |
| Aventador SVJ | [Lamborghini Aventador with Interior](https://skfb.ly/ovA69) | BlackCube | CC BY 4.0 |
| Temerario | [Lamborghini Temerario (2025)](https://skfb.ly/pwoVt) | Harsh Palan | CC BY 4.0 |
| Gallardo | [Lamborghini Gallardo 2010](https://skfb.ly/6R8VY) | Artem P | CC BY 4.0 |
| F40 | [Ferrari f40](https://skfb.ly/oRnMV) | Black Snow | CC BY 4.0 |
| 911 Turbo (930) | [(FREE) Porsche 911 Carrera 4S](https://skfb.ly/6WGTU) | Lionsharp Studios | CC BY-SA 4.0 — 수정한 `cars/p911.glb`도 CC BY-SA 4.0으로 배포 |
| Concept GT | [Car Concept (Khronos glTF Sample Assets)](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | Eric Chadwick / Darmstadt Graphics Group, 원본 Unity Fan | CC BY 4.0 |
| Terzo Millennio | [Lamborghini - Ferzor](https://skfb.ly/otQHV) | SINNIK | CC BY 4.0 |

차량 모델 출처 정리는 [supercar3d/supercar_3D_asssets](https://github.com/supercar3d/supercar_3D_asssets)를 참고했습니다.

## 환경맵 (HDRI)
three.js 예제에 포함된 [Poly Haven](https://polyhaven.com) HDRI (CC0): San Giuseppe Bridge, Quarry 01, Blouberg Sunrise 2, Pedestrian Overpass, Moonless Golf. `env/*.png`에 RGBE 형식으로 담아 사용합니다.

## 엔진
[three.js](https://threejs.org) (MIT)
