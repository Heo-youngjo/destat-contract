// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

struct Question {
    string question;
    string[] options;
}

struct Answer {
    address respondent;
    uint8[] answers;
}

contract Survey {
    string public title;
    string public description;
    uint256 public targetNumber;
    uint256 public rewardAmount;

    Question[] public questions;
    Answer[] public answers;

    constructor(
        string memory _title,
        string memory _description,
        uint256 _targetNumber,
        Question[] memory _questions
    ) payable {
        require(_targetNumber > 0, "targetNumber must be > 0");

        title = _title;
        description = _description;
        targetNumber = _targetNumber;

        // 1인당 지급할 보상금 계산
        rewardAmount = msg.value / _targetNumber;

        // memory -> storage 복사 (중첩 동적배열 안전하게 수동 복사)
        for (uint256 i = 0; i < _questions.length; i++) {
            questions.push();
            Question storage q = questions[questions.length - 1];
            q.question = _questions[i].question;

            for (uint256 j = 0; j < _questions[i].options.length; j++) {
                q.options.push(_questions[i].options[j]);
            }
        }
    }

    function submitAnswer(Answer calldata _answer) external {
        // 질문 개수와 답변 개수가 일치하는지 확인
        require(
            _answer.answers.length == questions.length,
            "Mismatched answers length"
        );

        // 목표 인원 미만일 때만 응답 허용
        require(answers.length < targetNumber, "This survey has been ended");

        // 실제 제출자와 응답자 주소 일치 확인
        require(
            _answer.respondent == msg.sender,
            "respondent must be msg.sender"
        );

        answers.push(
            Answer({
                respondent: msg.sender,
                answers: _answer.answers
            })
        );

        // 응답자에게 보상금 지급
        payable(msg.sender).transfer(rewardAmount);
    }

    function getQuestions() external view returns (Question[] memory) {
        return questions;
    }

    function getAnswersCount() external view returns (uint256) {
        return answers.length;
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}