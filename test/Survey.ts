import { expect } from "chai";
import { network } from "hardhat";

// 🌟 핵심 포인트: Counter.ts와 똑같이 파일 맨 위에서 ethers를 꺼내옵니다!
const { ethers } = await network.connect();

interface Question {
  question: string;
  options: string[];
}

describe("Survey Contract Test", function () {
  it("Survey init", async () => {
    // 1. 데이터 세팅
    const title = "막무가내 설문조사";
    const description = "중앙화된 설문조사로서, 모든 데이터는 공개되지 않으며 설문조사를 게시한자만 볼 수 있습니다.";
    const questions: Question[] = [
      {
        question: "누가 내 응답을 관리할때 더 솔직할 수 있을까요?",
        options: [
          "구글폼 운영자",
          "탈중앙화된 블록체인 (관리주체 없으며 모든 데이터 공개)",
          "상관 없음"
        ]
      },
      {
        question: "만약 내일 갑자기 외계인이 나타난다면, 나는...",
        options: [
          "외계인한테 졸라서 우주여행 떠나기",
          "일단 숨고본다",
          "싸운다",
          "친구가 될수 있는 온갖 방법을 찾아본다"
        ]
      },
      {
        question: "짜장 vs. 짬뽕",
        options: ["짜장", "짬뽕", "인생 딜레마"]
      }
    ];

    // 2. 배포 (이제 에러 없이 완벽하게 작동할 겁니다)
    const s = await ethers.deployContract("Survey", [
      title,
      description,
      questions,
    ]);

    // 3. 검증
    const _title = await s.title();
    const _desc = await s.description();
    const _questions = (await s.getQuestions()) as Question[];

    expect(_title).eq(title);
    expect(_desc).eq(description);
    expect(_questions[0].options).deep.eq(questions[0].options);

    // 4. 응답 테스트
    const signers = await ethers.getSigners();
    const respondent = signers[1];

    // s.connect()를 통해 응답자 계정으로 함수 실행
    // (타입 에러 방지를 위해 as any 추가)
    await (s.connect(respondent) as any).submitAnswer({
      respondent: respondent.address,
      answers: [1],
    });

    // 5. 결과 출력
    console.log(await (s as any).getAnswers());
  });
});