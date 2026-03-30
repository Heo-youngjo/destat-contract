import { expect } from "chai";
import hre from "hardhat";

interface Question {
  question: string;
  options: string[];
}

describe("Survey Contract Test", function () {
  let ethers: any;

  before(async function () {
    ({ ethers } = await hre.network.connect());
  });

  it("Survey init and reward test", async () => {
    const title = "막무가내 설문조사";
    const description =
      "중앙화된 설문조사로서, 모든 데이터는 공개되지 않으며 설문조사를 게시한자만 볼 수 있습니다.";

    const questions: Question[] = [
      {
        question: "짜장 vs. 짬뽕",
        options: ["짜장", "짬뽕", "인생 딜레마"],
      },
    ];

    const factory = await ethers.deployContract("SurveyFactory", [
      ethers.parseEther("50"),
      ethers.parseEther("0.1"),
    ]);
    await factory.waitForDeployment();

    await factory.createSurvey(
      {
        title,
        description,
        targetNumber: 100,
        questions,
      },
      {
        value: ethers.parseEther("100"),
      }
    );

    const surveys = await factory.getSurveys();
    expect(surveys.length).to.equal(1);

    const survey = await ethers.getContractAt("Survey", surveys[0]);
    const signers = await ethers.getSigners();
    const respondent = signers[0];

    const beforeBalance = await ethers.provider.getBalance(respondent.address);

    const submitTx = await survey.connect(respondent).submitAnswer({
      respondent: respondent.address,
      answers: [1],
    });
    await submitTx.wait();

    const afterBalance = await ethers.provider.getBalance(respondent.address);

    expect(await survey.title()).to.equal(title);
    expect(await survey.description()).to.equal(description);
    expect(await survey.targetNumber()).to.equal(100);
    expect(await survey.rewardAmount()).to.equal(ethers.parseEther("1"));
    expect(await survey.getAnswersCount()).to.equal(1);
    expect(await survey.getBalance()).to.equal(ethers.parseEther("99"));

    expect(afterBalance).to.be.greaterThan(beforeBalance);
  });
});