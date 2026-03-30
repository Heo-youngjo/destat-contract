// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

struct Question {
    string question;
    string[] options;
}

contract Survey {
    string public title;
    string public description;
    Question[] public questions;

    constructor(
        string memory _title, 
        string memory _description, 
        Question[] memory _questions
    ) {
        title = _title;
        description = _description;

        // 전달받은 질문 배열을 스토리지(블록체인)에 하나씩 저장
        for (uint i = 0; i < _questions.length; i++) {
            questions.push(
                Question({
                    question: _questions[i].question,
                    options: _questions[i].options
                })
            );
        }
    }

    // 배열 전체를 한 번에 반환하는 함수 (테스트 코드에서 호출하기 위함)
    function getQuestions() external view returns (Question[] memory) {
        return questions;
    }
}